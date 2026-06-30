import { EdgeBlock, EdgeSubtype } from "@tula/shared-types";
import { evaluateEdgeCondition } from "../core/edge-strategies/condition-utils";
import { SimEdge, SimNode, NodeState, DelaySimState } from "../core/types";
import {
  EngineTreeBuildContext,
  TransferTreeNode,
  TreeNodePriority,
} from "./tree-types";
import { clampInt, getNodeType, isConditionalEdge, isModifierEdge, isProbabilisticEdge, isTriggerEdge, resolveEdgeValue } from "../utils";

const DEFAULT_RANDOM = () => Math.random();


function getRandom(ctx: EngineTreeBuildContext): number {
  return ctx.random ? ctx.random() : DEFAULT_RANDOM();
}

function getPoolStateValue(
  node: SimNode,
  state: NodeState | undefined,
): number {
  if (state && state.type === "pool") {
    return clampInt(state.value);
  }
  const value =
    typeof node.data?.value === "number"
      ? node.data.value
      : typeof node.data?.initialValue === "number"
        ? node.data.initialValue
        : 0;
  return clampInt(value);
}

/**
 * Applies modifier: copies the current value of the source pool
 * into the target node (sendAmount for Pool or consumptionAmount for Consumer).
 */
function applyModifierEdge(
  sourceNode: SimNode,
  edge: SimEdge,
  ctx: EngineTreeBuildContext
): void {
  const targetNode = ctx.graph.nodes.get(edge.target);
  if (!targetNode) return;

  const sourceType = getNodeType(sourceNode);
  if (sourceType !== "pool") return; // only from pool

  const targetType = getNodeType(targetNode);
  if (targetType !== "pool" && targetType !== "consumer") return;

  // Get current value of the source pool
  const state = ctx.nodeStates.get(sourceNode.id);
  let sourceValue = 0;
  if (state && state.type === "pool") {
    sourceValue = state.value;
  } else {
    sourceValue =
      typeof sourceNode.data?.value === "number" ? sourceNode.data.value : 0;
  }
  if (sourceValue <= 0) return;

  if (targetType === "pool") {
    const outgoing = getOutgoingEdges(ctx, targetNode.id).filter(e => !isTriggerEdge(e) && !isModifierEdge(e));
    for (const outEdge of outgoing) {
      if (outEdge.data?.value !== sourceValue) {
        if (!outEdge.data) outEdge.data = {};
        outEdge.data.value = sourceValue;
        ctx.commitStore?.(outEdge.id, { value: sourceValue });
      }
    }
  } else if (targetType === "consumer") {
    const incomingIds = ctx.graph.incoming.get(targetNode.id) ?? [];
    const incoming = incomingIds
      .map(id => ctx.graph.edges.get(id))
      .filter((e): e is SimEdge => {
        if (!e) return false;
        return !isTriggerEdge(e) && !isModifierEdge(e);
      });
    for (const inEdge of incoming) {
      if (inEdge.data?.value !== sourceValue) {
        if (!inEdge.data) inEdge.data = {};
        inEdge.data.value = sourceValue;
        ctx.commitStore?.(inEdge.id, { value: sourceValue });
      }
    }
  }
}

function getDelayState(
  state: NodeState | undefined,
): DelaySimState | undefined {
  return state && state.type === "delay" ? state : undefined;
}

function getOutgoingEdges(ctx: EngineTreeBuildContext, nodeId: string): SimEdge[] {
  const edgeIds = ctx.graph.outgoing.get(nodeId) ?? [];
  return edgeIds
    .map((edgeId) => ctx.graph.edges.get(edgeId))
    .filter((edge): edge is SimEdge => Boolean(edge));
}

function makeTreeNodeId(
  sourceId: string,
  targetId: string,
  edgeId: string,
  path: string,
): string {
  return `${sourceId}→${targetId}#${edgeId}${path ? `@${path}` : ""}`;
}

function getEdgeWeight(edge: SimEdge): number {
  const data = edge.data ?? {};
  const explicit = data.probabilityValue ?? data.probability;
  if (
    typeof explicit === "number" &&
    Number.isFinite(explicit) &&
    explicit > 0
  ) {
    return explicit;
  }
  return 1;
}

function splitEqually(amount: number, count: number): number[] {
  const safeAmount = clampInt(amount);
  if (count <= 0 || safeAmount <= 0) return [];
  const base = Math.floor(safeAmount / count);
  let remainder = safeAmount % count;
  return Array.from({ length: count }, () => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    return base + extra;
  });
}

function splitByProbability(
  amount: number,
  edges: SimEdge[],
): Map<string, number> {
  const safeAmount = clampInt(amount);
  const result = new Map<string, number>();
  if (safeAmount <= 0 || edges.length === 0) return result;

  const weights = edges.map((edge) => Math.max(0, getEdgeWeight(edge)));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  if (totalWeight <= 0) {
    const even = splitEqually(safeAmount, edges.length);
    edges.forEach((edge, idx) => result.set(edge.id, even[idx] ?? 0));
    return result;
  }

  let allocated = 0;
  edges.forEach((edge, idx) => {
    const raw = (safeAmount * weights[idx]) / totalWeight;
    const value = Math.floor(raw);
    result.set(edge.id, value);
    allocated += value;
  });

  let remainder = safeAmount - allocated;
  if (remainder > 0) {
    const strongestWeight = Math.max(...weights);
    const strongestIndex = weights.findIndex(
      (weight) => weight === strongestWeight,
    );
    const strongestEdge = edges[strongestIndex] ?? edges[0];
    result.set(
      strongestEdge.id,
      (result.get(strongestEdge.id) ?? 0) + remainder,
    );
  }

  return result;
}

function splitProportionally(
  amount: number,
  targets: Array<{ edge: SimEdge; desired: number }>,
): Map<string, number> {
  const result = new Map<string, number>();
  const totalDesired = targets.reduce((sum, t) => sum + t.desired, 0);
  if (amount <= 0 || totalDesired <= 0) {
    targets.forEach(t => result.set(t.edge.id, 0));
    return result;
  }
  let allocated = 0;
  targets.forEach(t => {
    const share = Math.floor((amount * t.desired) / totalDesired);
    result.set(t.edge.id, share);
    allocated += share;
  });
  let remainder = amount - allocated;
  if (remainder > 0 && targets.length > 0) {
    const sorted = [...targets].sort((a, b) => b.desired - a.desired);
    const top = sorted[0];
    result.set(top.edge.id, (result.get(top.edge.id) ?? 0) + remainder);
  }
  return result;
}

function getEdgeGenerationAmount(
  node: SimNode,
  edge: SimEdge,
  ctx: EngineTreeBuildContext,
): number {
  const distributionType = String(
    node.data?.distributionType ?? "deterministic",
  ).toLowerCase();

  if (distributionType === "temporal") {
    const startTurn =
      typeof node.data?.startTurn === "number" ? node.data.startTurn : 0;
    const interval =
      typeof node.data?.interval === "number" ? node.data.interval : 1;
    if (ctx.time < startTurn) return 0;
    if (interval <= 0) return 0;
    if ((ctx.time - startTurn) % interval !== 0) return 0;
  }

  const baseRate = resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));

  if (distributionType === "normal") {
    const mean =
      typeof node.data?.mean === "number" ? node.data.mean : baseRate;
    const stddev =
      typeof node.data?.stddev === "number"
        ? node.data.stddev
        : Math.max(0, mean * 0.1);
    const u1 = Math.max(1e-9, getRandom(ctx));
    const u2 = Math.max(1e-9, getRandom(ctx));
    const boxMuller =
      Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return clampInt(mean + boxMuller * stddev);
  }

  if (distributionType === "exponential") {
    const rate =
      typeof node.data?.rate === "number" && node.data.rate > 0
        ? node.data.rate
        : 1;
    const u = Math.max(1e-9, getRandom(ctx));
    return clampInt(-Math.log(1 - u) / rate);
  }

  return clampInt(baseRate);
}

function getConverterOutgoingAmountForEdge(
  converterNode: SimNode,
  incomingEdge: SimEdge,
  outgoingEdge: SimEdge,
  incomingAmount: number,
  ctx: EngineTreeBuildContext,
): number {
  const inVal = resolveEdgeValue(incomingEdge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
  const outVal = resolveEdgeValue(outgoingEdge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
  const ratio = inVal > 0 ? (outVal / inVal) : outVal;
  return clampInt(incomingAmount * ratio);
}

function buildOutgoingAllocations(
  sourceNode: SimNode,
  amount: number,
  ctx: EngineTreeBuildContext,
  outgoingEdges: SimEdge[],
): Array<{ edge: SimEdge; amount: number; isTrigger: boolean }> {
  const resourceEdges = outgoingEdges.filter((edge) => !isTriggerEdge(edge));
  const triggerEdges = outgoingEdges.filter(isTriggerEdge);
  const allocations: Array<{
    edge: SimEdge;
    amount: number;
    isTrigger: boolean;
  }> = [];

  for (const edge of triggerEdges) {
    allocations.push({ edge, amount: 1, isTrigger: true });
  }

  // ---- Modifiers: apply immediately and exclude from resourceEdges ----
  const modifierEdges = resourceEdges.filter(isModifierEdge);
  for (const edge of modifierEdges) {
    applyModifierEdge(sourceNode, edge, ctx);
  }
  const nonModifierEdges = resourceEdges.filter(
    (edge) => !isModifierEdge(edge)
  );

  if (nonModifierEdges.length === 0) {
    return allocations; // only trigger and modifiers
  }

  if (nonModifierEdges.length === 0) {
    return allocations;
  }

  const activeConditionalEdges = nonModifierEdges.filter(
    (edge) =>
      isConditionalEdge(edge) &&
      evaluateEdgeCondition(
        edge,
        amount,
        String(sourceNode.data?.type ?? "int"),
      ),
  );
  if (activeConditionalEdges.length > 0) {
    const shares = splitEqually(amount, activeConditionalEdges.length);
    activeConditionalEdges.forEach((edge, idx) => {
      const share = shares[idx] ?? 0;
      if (share > 0)
        allocations.push({ edge, amount: share, isTrigger: false });
    });
    return allocations;
  }

  const probabilisticEdges = nonModifierEdges.filter(isProbabilisticEdge);
  if (probabilisticEdges.length > 0) {
    const split = splitByProbability(amount, probabilisticEdges);
    probabilisticEdges.forEach((edge) => {
      const share = split.get(edge.id) ?? 0;
      if (share > 0)
        allocations.push({ edge, amount: share, isTrigger: false });
    });
    return allocations;
  }

  if (getNodeType(sourceNode) === "source") {
    nonModifierEdges.forEach((edge) => {
      allocations.push({ edge, amount: clampInt(amount), isTrigger: false });
    });
    return allocations;
  }

  if (getNodeType(sourceNode) === "pool") {
    const edgeDesired = nonModifierEdges.map(edge => resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values())));
    const targets = nonModifierEdges.map((edge, idx) => ({ edge, desired: edgeDesired[idx] }));
    const allocated = splitProportionally(amount, targets);
    nonModifierEdges.forEach((edge) => {
      const share = allocated.get(edge.id) ?? 0;
      if (share > 0) allocations.push({ edge, amount: share, isTrigger: false });
    });
    return allocations;
  }

  const shares = splitEqually(amount, nonModifierEdges.length);
  nonModifierEdges.forEach((edge, idx) => {
    const share = shares[idx] ?? 0;
    if (share > 0) allocations.push({ edge, amount: share, isTrigger: false });
  });

  return allocations;
}

function buildSubtreeForEdge(
  sourceNode: SimNode,
  targetNode: SimNode,
  edge: SimEdge,
  amount: number,
  priority: TreeNodePriority,
  ctx: EngineTreeBuildContext,
  ancestry: string[],
  path: string,
): TransferTreeNode | null {
  const targetType = getNodeType(targetNode);
  const incomingAmount = clampInt(amount);
  if (incomingAmount <= 0) return null;

  if (isModifierEdge(edge)) {
    return null; // modifier does not create a subtree
  }

  const currentPath = `${path}/${edge.id}`;
  const treeNode: TransferTreeNode = {
    id: makeTreeNodeId(sourceNode.id, targetNode.id, edge.id, currentPath),
    sourceId: sourceNode.id,
    targetId: targetNode.id,
    edgeId: edge.id,
    amount: incomingAmount,
    priority,
    skipWithdraw: Boolean(false),
    isTrigger: Boolean(
      isTriggerEdge(edge) || targetType === "trigger",
    ),
    children: [],
    sourceType: getNodeType(sourceNode),
    targetType,
    edgeBlock: String(edge.data?.edgeBlock ?? EdgeBlock.Resource),
    edgeSubtype: String(edge.data?.edgeSubtype ?? EdgeSubtype.Default),
    path: currentPath,
  };

  if (ancestry.includes(targetNode.id)) {
    return treeNode;
  }

  const nextAncestry = [...ancestry, targetNode.id];

  if (targetType === "consumer") {
    treeNode.skipWithdraw = false;
    const limit = resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
    const cappedAmount = Math.min(incomingAmount, Math.max(1, Math.floor(limit)));
    treeNode.amount = cappedAmount;
    return treeNode;
  }

  if (targetType === "delay") {
    return treeNode;
  }

  if (targetType === "end") {
    return treeNode;
  }

  if (targetType === "converter") {
    const outgoingEdges = getOutgoingEdges(ctx, targetNode.id).filter(e => !isModifierEdge(e) && !isTriggerEdge(e));
    const childTrees: TransferTreeNode[] = [];
    
    for (const outEdge of outgoingEdges) {
      const outAmount = getConverterOutgoingAmountForEdge(targetNode, edge, outEdge, incomingAmount, ctx);
      if (outAmount > 0) {
        const targetChild = ctx.graph.nodes.get(outEdge.target);
        if (targetChild) {
          const subtree = buildSubtreeForEdge(
            targetNode,
            targetChild,
            outEdge,
            outAmount,
            priority,
            ctx,
            nextAncestry,
            currentPath
          );
          if (subtree) childTrees.push(subtree);
        }
      }
    }
    
    const triggerEdges = getOutgoingEdges(ctx, targetNode.id).filter(isTriggerEdge);
    for (const trigEdge of triggerEdges) {
      const targetChild = ctx.graph.nodes.get(trigEdge.target);
      if (targetChild) {
        const subtree = buildSubtreeForEdge(
          targetNode,
          targetChild,
          trigEdge,
          1,
          priority,
          ctx,
          nextAncestry,
          currentPath
        );
        if (subtree) childTrees.push(subtree);
      }
    }
    
    treeNode.children = childTrees;
    return treeNode;
  }

  let outgoingAmount = incomingAmount;

  if (targetType === "trigger") {
    outgoingAmount = 1;
  }

  const childTrees = buildOutgoingTreesFromNode(
    targetNode,
    outgoingAmount,
    priority,
    ctx,
    nextAncestry,
    currentPath,
  );

  treeNode.children = childTrees;
  return treeNode;
}

function buildOutgoingTreesFromNode(
  sourceNode: SimNode,
  amount: number,
  priority: TreeNodePriority,
  ctx: EngineTreeBuildContext,
  ancestry: string[],
  path: string,
): TransferTreeNode[] {
  const outgoingEdges = getOutgoingEdges(ctx, sourceNode.id);
  if (outgoingEdges.length === 0) return [];

  const allocations = buildOutgoingAllocations(
    sourceNode,
    amount,
    ctx,
    outgoingEdges,
  );

  // Group allocations by edge id and sum amounts
  const edgeAmountMap = new Map<string, number>();
  for (const alloc of allocations) {
    const existing = edgeAmountMap.get(alloc.edge.id) ?? 0;
    edgeAmountMap.set(alloc.edge.id, existing + alloc.amount);
  }

  const trees: TransferTreeNode[] = [];
  for (const [edgeId, totalAmount] of edgeAmountMap.entries()) {
    const edge = outgoingEdges.find(e => e.id === edgeId);
    if (!edge) continue;
    const targetNode = ctx.graph.nodes.get(edge.target);
    if (!targetNode) continue;
    // For consumers, cap the total amount *before* building the subtree
    let finalAmount = totalAmount;
    if (getNodeType(targetNode) === "consumer") {
      const limit = resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
      finalAmount = Math.min(totalAmount, Math.max(1, Math.floor(limit)));
    }

    const subtree = buildSubtreeForEdge(
      sourceNode,
      targetNode,
      edge,
      finalAmount,
      priority,
      ctx,
      ancestry,
      path,
    );
    if (subtree) trees.push(subtree);
  }
  return trees;
}

function buildSourceRoots(
  node: SimNode,
  amount: number,
  priority: TreeNodePriority,
  ctx: EngineTreeBuildContext,
): TransferTreeNode[] {
  if (amount <= 0) return [];
  return buildOutgoingTreesFromNode(
    node,
    amount,
    priority,
    ctx,
    [node.id],
    `root:${node.id}`,
  );
}

export function findRootSources(
  nodes: SimNode[],
  edges: SimEdge[],
  nodeStates: Map<string, NodeState>,
): SimNode[] {
  const incomingByNode = new Map<string, number>();
  for (const edge of edges) {
    incomingByNode.set(edge.target, (incomingByNode.get(edge.target) ?? 0) + 1);
  }

  return nodes.filter((node) => {
    const type = getNodeType(node);
    if (type === "source") return true;
    if (type !== "pool") return false;

    if ((incomingByNode.get(node.id) ?? 0) > 0) return false;

    const state = nodeStates.get(node.id);
    const value = getPoolStateValue(node, state);
    const outgoing = edges.filter(e => e.source === node.id && !isTriggerEdge(e) && !isModifierEdge(e));
    const totalDesired = outgoing.reduce((sum, e) => sum + resolveEdgeValue(e, edges, nodes), 0);
    return (totalDesired > 0 && value > 0);
  });
}

export function buildTransferTree(
  targetNode: SimNode,
  incomingAmount: number,
  ctx: EngineTreeBuildContext,
  sourceNode: SimNode,
  edge: SimEdge,
  priority: TreeNodePriority,
  path = "root",
  ancestry: string[] = [sourceNode.id],
): TransferTreeNode | null {
  return buildSubtreeForEdge(
    sourceNode,
    targetNode,
    edge,
    incomingAmount,
    priority,
    ctx,
    ancestry,
    path,
  );
}

/**
 * Applies all modifiers (edges with edgeSubtype === 'modifier') to the entire graph.
 * Called once before building transfer trees.
 */
function applyAllModifierEdges(ctx: EngineTreeBuildContext): void {
  for (const node of ctx.graph.nodes.values()) {
    const outgoingEdges = getOutgoingEdges(ctx, node.id);
    const modifierEdges = outgoingEdges.filter(isModifierEdge);
    for (const edge of modifierEdges) {
      applyModifierEdge(node, edge, ctx);
    }
  }
}

export function buildTransferForest(ctx: EngineTreeBuildContext): TransferTreeNode[] {
  applyAllModifierEdges(ctx);
  const trees: TransferTreeNode[] = [];

  for (const node of ctx.graph.nodes.values()) {
    const type = getNodeType(node);
    const state = ctx.nodeStates.get(node.id);

    if (type === "delay") {
      const delayState = state && state.type === "delay" ? state : undefined;
      if (delayState) {
        delayState.buffer.forEach((entry: any) => {
          if (entry.remainingSteps <= 0 && entry.amount > 0) {
            const amount = clampInt(entry.amount);
            if (amount > 0) {
              const sourceTrees = buildSourceRoots(node, amount, 2, ctx);
              for (const tree of sourceTrees) {
                tree.bufferEntryId = entry.id; // ← carry the entry id
              }
              trees.push(...sourceTrees);
            }
          }
        });
      }
      continue;
    }

    if (type === "source") {
      const outgoingEdges = getOutgoingEdges(ctx, node.id).filter(e => !isTriggerEdge(e) && !isModifierEdge(e));
      for (const edge of outgoingEdges) {
        const amount = getEdgeGenerationAmount(node, edge, ctx);
        if (amount > 0) {
          const targetNode = ctx.graph.nodes.get(edge.target);
          if (targetNode) {
            const subtree = buildSubtreeForEdge(
              node,
              targetNode,
              edge,
              amount,
              0,
              ctx,
              [node.id],
              `root:${node.id}`
            );
            if (subtree) trees.push(subtree);
          }
        }
      }
      continue;
    }

    if (type === "pool") {
      // Only treat as root if it has no incoming edges.
      const hasIncoming = (ctx.graph.incoming.get(node.id)?.length ?? 0) > 0;
      if (hasIncoming) continue; // will be reached via incoming transfer

      const outgoingEdges = getOutgoingEdges(ctx, node.id).filter(e => !isTriggerEdge(e) && !isModifierEdge(e));
      if (outgoingEdges.length > 0) {
        const currentValue = getPoolStateValue(node, state);
        const edgeDesired = outgoingEdges.map(edge => resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values())));
        const totalDesired = edgeDesired.reduce((sum, val) => sum + val, 0);
        const actualTotal = Math.min(currentValue, totalDesired);

        const targets = outgoingEdges.map((edge, idx) => ({ edge, desired: edgeDesired[idx] }));
        const allocated = splitProportionally(actualTotal, targets);

        for (const edge of outgoingEdges) {
          const finalAmount = allocated.get(edge.id) ?? 0;
          if (finalAmount > 0) {
            const targetNode = ctx.graph.nodes.get(edge.target);
            if (targetNode) {
              const priority = findRootPriorityForPool(node, state, ctx);
              const subtree = buildSubtreeForEdge(
                node,
                targetNode,
                edge,
                finalAmount,
                priority,
                ctx,
                [node.id],
                `root:${node.id}`
              );
              if (subtree) trees.push(subtree);
            }
          }
        }
      }
      continue;
    }
  }

  return trees;
}

function findRootPriorityForPool(
  node: SimNode,
  state: NodeState | undefined,
  ctx: EngineTreeBuildContext,
): TreeNodePriority {
  const outgoingEdges = getOutgoingEdges(ctx, node.id);
  const hasConditional = outgoingEdges.some(isConditionalEdge);
  return hasConditional ? 1 : 2;
}

export function groupTreesByPriority(
  trees: TransferTreeNode[],
): TransferTreeNode[][] {
  const ordered = [...trees].sort(
    (a, b) =>
      a.priority - b.priority ||
      a.sourceId.localeCompare(b.sourceId) ||
      a.edgeId.localeCompare(b.edgeId),
  );
  const groups: TransferTreeNode[][] = [];

  for (const tree of ordered) {
    const lastGroup = groups[groups.length - 1];
    if (!lastGroup || lastGroup[0].priority !== tree.priority) {
      groups.push([tree]);
    } else {
      lastGroup.push(tree);
    }
  }

  return groups;
}