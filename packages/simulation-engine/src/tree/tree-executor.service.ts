import { TransferTreeNode, TreeCommitEvent } from "./tree-types";
import { NodeBehaviorEngineContext } from "./strategies/node-behavior.interface";
import { NodeBehaviorRegistry } from "./strategies/behavior-registry";
import { clampInt, getNodeType } from "../utils";

export class TreeExecutorService {
  public withdrawUnit(
    context: NodeBehaviorEngineContext,
    sourceNodeId: string,
    amount = 1,
    bufferEntryId?: string
  ): void {
    const delta = clampInt(amount);
    if (delta <= 0) return;

    const node = context.getNode(sourceNodeId);
    if (!node) return;

    const nodeType = getNodeType(node);
    const registry = NodeBehaviorRegistry.getInstance();
    const behavior = registry.getBehavior(nodeType);

    if (behavior && behavior.withdraw) {
      behavior.withdraw(context, sourceNodeId, delta, bufferEntryId);
    }
  }

  public depositUnit(
    context: NodeBehaviorEngineContext,
    targetNodeId: string,
    amount = 1,
    depositContext?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    }
  ): void {
    const delta = clampInt(amount);
    if (delta <= 0) return;

    const targetNode = context.getNode(targetNodeId);
    if (!targetNode) return;

    const targetType = getNodeType(targetNode);
    const registry = NodeBehaviorRegistry.getInstance();
    const behavior = registry.getBehavior(targetType);

    if (behavior && behavior.deposit) {
      behavior.deposit(context, targetNodeId, delta, depositContext);
    }
  }

  private finalizeTreeSync(
    context: NodeBehaviorEngineContext,
    tree: TransferTreeNode
  ): TreeCommitEvent[] {
    const events: TreeCommitEvent[] = [];
    const registry = NodeBehaviorRegistry.getInstance();

    const walk = (node: TransferTreeNode) => {
      const targetNode = context.getNode(node.targetId);
      if (!targetNode) {
        for (let i = 0; i < node.children.length; i++) walk(node.children[i]);
        return;
      }

      const nodeType = getNodeType(targetNode);
      const behavior = registry.getBehavior(nodeType);
      if (behavior && behavior.finalize) {
        behavior.finalize(context, targetNode, events);
      }

      for (let i = 0; i < node.children.length; i++) walk(node.children[i]);
    };

    walk(tree);

    events.push({
      type: "TREE_COMMITTED",
      treeId: tree.id,
      rootSourceId: tree.sourceId,
      rootTargetId: tree.targetId,
      amount: tree.amount,
    });

    for (let i = 0; i < events.length; i++) {
      context.pushEvent(events[i]);
    }

    return events;
  }

  public async finalizeTree(
    context: NodeBehaviorEngineContext,
    tree: TransferTreeNode
  ): Promise<TreeCommitEvent[]> {
    return this.finalizeTreeSync(context, tree);
  }

  public executeTree(
    context: NodeBehaviorEngineContext,
    tree: TransferTreeNode
  ): void {
    // Condition evaluation for Pools is already handled by TreeBuilder during task generation
    // Re-evaluating it here causes race conditions with other root tasks that might have mutated the state


    if (!tree.skipWithdraw && !tree.isTrigger) {
      this.withdrawUnit(context, tree.sourceId, tree.amount, tree.bufferEntryId);
    }

    const targetNode = context.getNode(tree.targetId);
    let targetPoolId: string | undefined = undefined;
    if (targetNode && getNodeType(targetNode) === "consumer") {
      const raw = targetNode.data?.targetPoolId;
      targetPoolId = typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : undefined;
    }

    if (!tree.isTrigger) {
      this.depositUnit(context, tree.targetId, tree.amount, {
        sourceNodeId: tree.sourceId,
        skipWithdraw: tree.skipWithdraw,
        targetPoolId,
      });
    }

    if (context.hasEventListeners !== false) {
      this.finalizeTreeSync(context, tree);
    }

    if (tree.children) {
      for (let i = 0; i < tree.children.length; i++) {
        this.executeTree(context, tree.children[i]);
      }
    }
  }

  public executeTrees(
    context: NodeBehaviorEngineContext,
    trees: TransferTreeNode[]
  ): void {
    trees.forEach((tree) => this.executeTree(context, tree));
  }
}
