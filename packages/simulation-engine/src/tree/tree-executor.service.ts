import { TransferTreeNode, TreeCommitEvent } from "./tree-types";
import { NodeBehaviorEngineContext } from "./strategies/node-behavior.interface";
import { NodeBehaviorRegistry } from "./strategies/behavior-registry";
import { clampInt, getNodeType } from "../utils";
import { evaluateEdgeCondition } from "../core/edge-strategies/condition-utils";
import { SimEdge } from "../core/types";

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

  public async finalizeTree(
    context: NodeBehaviorEngineContext,
    tree: TransferTreeNode
  ): Promise<TreeCommitEvent[]> {
    const events: TreeCommitEvent[] = [];
    const registry = NodeBehaviorRegistry.getInstance();

    const walk = (node: TransferTreeNode) => {
      const targetNode = context.getNode(node.targetId);
      if (!targetNode) {
        node.children.forEach(walk);
        return;
      }

      const nodeType = getNodeType(targetNode);
      const behavior = registry.getBehavior(nodeType);
      if (behavior && behavior.finalize) {
        behavior.finalize(context, targetNode, events);
      }

      node.children.forEach(walk);
    };

    walk(tree);

    events.push({
      type: "TREE_COMMITTED",
      treeId: tree.id,
      rootSourceId: tree.sourceId,
      rootTargetId: tree.targetId,
      amount: tree.amount,
    });

    events.forEach((event) => {
      context.pushEvent(event);
    });

    return events;
  }

  public executeTree(
    context: NodeBehaviorEngineContext,
    tree: TransferTreeNode
  ): void {
    if (tree.isConditional) {
      const sourceNode = context.getNode(tree.sourceId);
      if (sourceNode && getNodeType(sourceNode) === "pool") {
        const state = context.getNodeState(tree.sourceId);
        let poolValue = 0;
        if (state && state.type === "pool") {
          poolValue = state.value;
        } else {
          poolValue = typeof sourceNode.data?.value === "number" ? sourceNode.data.value : 0;
        }
        
        const dummyEdge = {
          id: tree.edgeId,
          source: tree.sourceId,
          target: tree.targetId,
          data: {
            edgeSubtype: "conditional",
            conditionOperator: tree.conditionOperator,
            conditionValue: tree.conditionValue,
          }
        } as SimEdge;

        if (!evaluateEdgeCondition(dummyEdge, poolValue, String(sourceNode.data?.type ?? "int"), context)) {
          tree.aborted = true;
          return; // Lazy evaluation: condition failed, abort this branch
        }
      }
    }

    if (!tree.skipWithdraw) {
      this.withdrawUnit(context, tree.sourceId, tree.amount, tree.bufferEntryId);
    }

    const targetNode = context.getNode(tree.targetId);
    let targetPoolId: string | undefined = undefined;
    if (targetNode && getNodeType(targetNode) === "consumer") {
      const raw = targetNode.data?.targetPoolId;
      targetPoolId = typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : undefined;
    }

    this.depositUnit(context, tree.targetId, tree.amount, {
      sourceNodeId: tree.sourceId,
      skipWithdraw: tree.skipWithdraw,
      targetPoolId,
    });

    void this.finalizeTree(context, tree);

    if (tree.children) {
      tree.children.forEach((child) => this.executeTree(context, child));
    }
  }

  public executeTrees(
    context: NodeBehaviorEngineContext,
    trees: TransferTreeNode[]
  ): void {
    trees.forEach((tree) => this.executeTree(context, tree));
  }
}
