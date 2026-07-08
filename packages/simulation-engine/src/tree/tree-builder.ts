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
  const num = Number(explicit);
  if (!Number.isNaN(num) && Number.isFinite(num) && num > 0) {
    return num;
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
    node.data?.distributionType ?? "temporal",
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
    if (isProbabilisticEdge(edge)) {
      const prob = getEdgeWeight(edge);
      const rand = getRandom(ctx);
      if (rand > prob) {
        ctx.missedEdges?.push(edge.id);
        continue;
      }
    }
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
    const sortedEdges = [...probabilisticEdges].sort(
      (a, b) => getEdgeWeight(b) - getEdgeWeight(a)
    );
    let remainingAmount = amount;
    const allEdges = Array.from(ctx.graph.edges.values());
    const allNodes = Array.from(ctx.graph.nodes.values());

    const isDeterministic = getNodeType(sourceNode) === "gate" && String(sourceNode.data?.gateType) === "deterministic";

    if (isDeterministic) {
      let remainingAmount = amount;
      const allEdges = Array.from(ctx.graph.edges.values());
      const allNodes = Array.from(ctx.graph.nodes.values());

      for (let unit = 0; unit < amount; unit++) {
        const rand = getRandom(ctx);
        let cumulative = 0;
        let selectedEdge = null;

        for (const edge of sortedEdges) {
          cumulative += getEdgeWeight(edge);
          if (rand <= cumulative) {
            selectedEdge = edge;
            break;
          }
        }

        if (selectedEdge) {
          let desired = remainingAmount; // Default take all remaining for this unit
          if (getNodeType(sourceNode) === "pool") {
            desired = resolveEdgeValue(selectedEdge, allEdges, allNodes);
          }
          const toTake = Math.min(Math.max(0, desired), 1); // take 1 unit per iteration
          if (toTake > 0) {
            allocations.push({ edge: selectedEdge, amount: toTake, isTrigger: false });
            remainingAmount -= toTake;
          }
          sortedEdges.forEach(e => {
            if (e.id !== selectedEdge!.id) ctx.missedEdges?.push(e.id);
          });
        } else {
          sortedEdges.forEach(e => ctx.missedEdges?.push(e.id));
        }
      }
      return allocations;
    }

    for (let i = 0; i < sortedEdges.length; i++) {
      const edge = sortedEdges[i];
      if (remainingAmount <= 0) {
        ctx.missedEdges?.push(edge.id);
        continue;
      }
      const prob = getEdgeWeight(edge);
      const rand = getRandom(ctx);
      if (rand <= prob) {
        let desired = remainingAmount;
        if (getNodeType(sourceNode) === "pool") {
           desired = resolveEdgeValue(edge, allEdges, allNodes);
        } else if (getNodeType(sourceNode) === "source") {
           desired = amount;
        }
        const toTake = Math.min(Math.max(0, desired), remainingAmount);
        if (toTake > 0) {
          allocations.push({ edge, amount: toTake, isTrigger: false });
          remainingAmount -= toTake;
        } else {
          ctx.missedEdges?.push(edge.id);
        }
      } else {
        ctx.missedEdges?.push(edge.id);
      }
    }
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
  treeNode.skipWithdraw = treeNode.isTrigger;

  // Allow loops within a single step, but prevent infinite recursion
  // Increased to 1000 to allow deep probabilistic loops to resolve naturally without artificial stops
  if (ancestry.filter(id => id === targetNode.id).length > 1000) {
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
    const childTrees: TransferTreeNode[] = [];
    
    // 1. Physical outgoing trigger edges
    const triggerEdges = getOutgoingEdges(ctx, targetNode.id);
    for (const trigEdge of triggerEdges) {
      if (isProbabilisticEdge(trigEdge)) {
        const prob = getEdgeWeight(trigEdge);
        if (getRandom(ctx) > prob) {
          ctx.missedEdges?.push(trigEdge.id);
          continue;
        }
      }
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

    // 2. Virtual connections via triggerEvent matching
    const targetNodeId = targetNode.data?.triggerEvent;
    if (typeof targetNodeId === "string" && targetNodeId.trim() !== "") {
      const targetSourceNode = ctx.graph.nodes.get(targetNodeId);
      if (targetSourceNode && getNodeType(targetSourceNode) === "source") {
        const isDeterministic = String(targetSourceNode.data?.distributionType ?? "temporal").toLowerCase() === "deterministic";
        if (isDeterministic) {
          const generatedTrees = buildSourceGenerationTrees(targetSourceNode, priority, ctx, nextAncestry, currentPath);
          childTrees.push(...generatedTrees);
        }
      }
    }

    treeNode.children = childTrees;
    return treeNode;
  }

  if (targetType === "source") {
    // A source triggered by a trigger edge evaluates its generation logic immediately!
    const childTrees = buildSourceGenerationTrees(targetNode, priority, ctx, nextAncestry, currentPath);
    treeNode.children = childTrees;
    return treeNode;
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

export function buildSourceGenerationTrees(
  node: SimNode,
  priority: TreeNodePriority,
  ctx: EngineTreeBuildContext,
  ancestry: string[],
  path: string
): TransferTreeNode[] {
  const trees: TransferTreeNode[] = [];
  const outgoingEdges = getOutgoingEdges(ctx, node.id);
  const resourceEdges = outgoingEdges.filter(e => {
    const targetNode = ctx.graph.nodes.get(e.target);
    const targetIsTrigger = targetNode && getNodeType(targetNode) === "trigger";
    return !isTriggerEdge(e) && !targetIsTrigger && !isModifierEdge(e);
  });
  const triggerEdges = outgoingEdges.filter(e => {
    const targetNode = ctx.graph.nodes.get(e.target);
    return isTriggerEdge(e) || (targetNode && getNodeType(targetNode) === "trigger");
  });

  for (const edge of resourceEdges) {
    if (isProbabilisticEdge(edge)) {
      const prob = getEdgeWeight(edge);
      if (getRandom(ctx) > prob) {
        ctx.missedEdges?.push(edge.id);
        continue;
      }
    }

    const amount = getEdgeGenerationAmount(node, edge, ctx);
    if (amount > 0) {
      const targetNode = ctx.graph.nodes.get(edge.target);
      if (targetNode) {
        const subtree = buildSubtreeForEdge(
          node,
          targetNode,
          edge,
          amount,
          priority,
          ctx,
          ancestry,
          path
        );
        if (subtree) trees.push(subtree);
      }
    }
  }
  for (const edge of triggerEdges) {
    if (isProbabilisticEdge(edge)) {
      const prob = getEdgeWeight(edge);
      if (getRandom(ctx) > prob) {
        ctx.missedEdges?.push(edge.id);
        continue;
      }
    }
    const targetNode = ctx.graph.nodes.get(edge.target);
    if (targetNode) {
      const subtree = buildSubtreeForEdge(node, targetNode, edge, 1, priority, ctx, ancestry, path);
      if (subtree) trees.push(subtree);
    }
  }

  return trees;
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
      const hasIncomingTrigger = (ctx.graph.incoming.get(node.id) ?? []).some(edgeId => {
        const edge = ctx.graph.edges.get(edgeId);
        return edge ? isTriggerEdge(edge) : false;
      });
      const isEvent = String(node.data?.distributionType ?? "temporal").toLowerCase() === "deterministic";
      
      if (hasIncomingTrigger || isEvent) {
        continue; // Will be triggered passively
      }

      const generatedTrees = buildSourceGenerationTrees(node, 0, ctx, [node.id], `root:${node.id}`);
      trees.push(...generatedTrees);
      continue;
    }

    if (type === "pool") {
      // Only treat as root if it has no incoming edges.
      const hasIncoming = (ctx.graph.incoming.get(node.id)?.length ?? 0) > 0;
      if (hasIncoming) continue; // will be reached via incoming transfer

      const outgoingEdges = getOutgoingEdges(ctx, node.id);
      const currentValue = getPoolStateValue(node, state);
      if (currentValue > 0) {
        const priority = findRootPriorityForPool(node, state, ctx);
        const allocations = buildOutgoingAllocations(node, currentValue, ctx, outgoingEdges);
        for (const alloc of allocations) {
          if (alloc.amount > 0) {
            const targetNode = ctx.graph.nodes.get(alloc.edge.target);
            if (targetNode) {
              const subtree = buildSubtreeForEdge(
                node,
                targetNode,
                alloc.edge,
                alloc.amount,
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