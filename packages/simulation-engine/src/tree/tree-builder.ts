import { EdgeBlock, EdgeSubtype, PendingTransferTask } from "@tula/shared-types";
import { evaluateEdgeCondition } from "../core/edge-strategies/condition-utils";
import { resolveParameterValue } from "../core/edge-strategies/parameter-resolver";
import { SimEdge, SimNode, NodeState, DelaySimState } from "../core/types";
import {
  EngineTreeBuildContext,
  TransferTreeNode,
  TreeNodePriority,
} from "./tree-types";
import { clampInt, EdgeResolveIndex, getNodeType, isConditionalEdge, isModifierEdge, isProbabilisticEdge, isTriggerEdge, resolveEdgeValue } from "../utils";

const DEFAULT_RANDOM = () => Math.random();
const EMPTY_EDGES: SimEdge[] = [];
const EMPTY_NODES: SimNode[] = [];

function getContextWrapper(ctx: EngineTreeBuildContext) {
  if (!ctx.contextWrapper) {
    ctx.contextWrapper = {
      getNodeState: (id: string) => ctx.nodeStates.get(id),
      getNode: (id: string) => ctx.graph.nodes.get(id),
      getNodesByName: (name: string) => getNodesByNameCached(ctx, name),
      parameters: ctx.parameters,
    };
  }
  return ctx.contextWrapper;
}

function getRandom(ctx: EngineTreeBuildContext): number {
  return ctx.random ? ctx.random() : DEFAULT_RANDOM();
}

function getNodesByNameCached(ctx: EngineTreeBuildContext, name: string): Array<{ id: string; state: NodeState | undefined }> {
  if (ctx.nodeIdsByName) {
    const ids = ctx.nodeIdsByName.get(name);
    if (!ids || ids.length === 0) return [];
    const arr: Array<{ id: string; state: NodeState | undefined }> = new Array(ids.length);
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      arr[i] = { id, state: ctx.nodeStates.get(id) };
    }
    return arr;
  }
  if (!ctx.nodesByNameMap) {
    ctx.nodesByNameMap = new Map();
    for (const n of ctx.graph.nodes.values()) {
      const nName = n.data?.name;
      if (typeof nName === 'string') {
        let arr = ctx.nodesByNameMap.get(nName);
        if (!arr) {
          arr = [];
          ctx.nodesByNameMap.set(nName, arr);
        }
        arr.push({ id: n.id, state: ctx.nodeStates.get(n.id) });
      }
    }
  }
  return ctx.nodesByNameMap.get(name) || [];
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

function getContextPoolValueFn(ctx: EngineTreeBuildContext): (poolId: string) => number {
  if (!ctx.getPoolValueFn) {
    ctx.getPoolValueFn = (id: string) => {
      const node = ctx.graph.nodes.get(id);
      if (!node) return 0;
      if (node.type === "referenceNode" || (node.data as any)?.type === "referenceNode") {
        const targetId = node.data?.targetNodeId;
        if (targetId && typeof targetId === "string") {
          const actualNode = ctx.graph.nodes.get(targetId);
          return actualNode ? getPoolStateValue(actualNode, ctx.nodeStates.get(targetId)) : 0;
        }
      }
      return getPoolStateValue(node, ctx.nodeStates.get(id));
    };
  }
  return ctx.getPoolValueFn;
}

function getContextResolveParamFn(ctx: EngineTreeBuildContext): undefined | ((paramName: string) => number | undefined) {
  if (!ctx.parameters || ctx.parameters.length === 0) return undefined;
  if (!ctx.resolveParamFn) {
    const getPoolValue = getContextPoolValueFn(ctx);
    const parameters = ctx.parameters;
    ctx.resolveParamFn = (paramName: string) => resolveParameterValue(paramName, parameters, getPoolValue);
  }
  return ctx.resolveParamFn;
}

function getContextResolveIndex(ctx: EngineTreeBuildContext): EdgeResolveIndex {
  if (!ctx.resolveIndex) {
    const incomingEdgesMap = new Map<string, SimEdge[]>();
    for (const edge of ctx.graph.edges.values()) {
      if (isTriggerEdge(edge) || isModifierEdge(edge)) continue;
      let list = incomingEdgesMap.get(edge.target);
      if (!list) {
        list = [];
        incomingEdgesMap.set(edge.target, list);
      }
      list.push(edge);
    }
    ctx.resolveIndex = {
      nodeMap: ctx.graph.nodes,
      incomingEdgesMap,
    };
  }
  return ctx.resolveIndex;
}

function resolveEdge(edge: SimEdge, ctx: EngineTreeBuildContext): number {
  return resolveEdgeValue(
    edge,
    EMPTY_EDGES,
    EMPTY_NODES,
    new Set(),
    new Map(),
    getContextResolveParamFn(ctx),
    getContextResolveIndex(ctx)
  );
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
    const outgoing = getOutgoingEdges(ctx, targetNode.id);
    for (let i = 0; i < outgoing.length; i++) {
      const outEdge = outgoing[i];
      if (isTriggerEdge(outEdge) || isModifierEdge(outEdge)) continue;
      if (outEdge.data?.value !== sourceValue) {
        if (!outEdge.data) outEdge.data = {};
        outEdge.data.value = sourceValue;
        ctx.commitStore?.(outEdge.id, { value: sourceValue });
      }
    }
  } else if (targetType === "consumer") {
    const incoming = getIncomingEdges(ctx, targetNode.id);
    for (let i = 0; i < incoming.length; i++) {
      const inEdge = incoming[i];
      if (isTriggerEdge(inEdge) || isModifierEdge(inEdge)) continue;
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
  if (ctx.graph.outgoingEdges) {
    return ctx.graph.outgoingEdges.get(nodeId) ?? EMPTY_EDGES;
  }
  const edgeIds = ctx.graph.outgoing.get(nodeId) ?? [];
  return edgeIds
    .map((edgeId) => ctx.graph.edges.get(edgeId))
    .filter((edge): edge is SimEdge => Boolean(edge));
}

function getIncomingEdges(ctx: EngineTreeBuildContext, nodeId: string): SimEdge[] {
  if (ctx.graph.incomingEdges) {
    return ctx.graph.incomingEdges.get(nodeId) ?? EMPTY_EDGES;
  }
  const edgeIds = ctx.graph.incoming.get(nodeId) ?? [];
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

function getEdgeWeight(edge: SimEdge, ctx: EngineTreeBuildContext): number {
  const data = edge.data ?? {};
  const explicit = data.probabilityValue ?? data.probability;

  if (typeof explicit === 'string' && ctx.parameters && ctx.parameters.length > 0) {
    const val = resolveParameterValue(explicit, ctx.parameters, getContextPoolValueFn(ctx));
    if (val !== undefined && val > 0) return val;
  }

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
  if (totalDesired === Infinity) {
    const infTargets = targets.filter(t => t.desired === Infinity);
    if (infTargets.length > 0) {
      const splitAmount = Math.floor(amount / infTargets.length);
      targets.forEach(t => {
        if (t.desired === Infinity) {
          result.set(t.edge.id, splitAmount);
          allocated += splitAmount;
        } else {
          result.set(t.edge.id, 0);
        }
      });
    }
  } else {
    targets.forEach(t => {
      const share = Math.floor((amount * t.desired) / totalDesired);
      result.set(t.edge.id, share);
      allocated += share;
    });
  }
  let remainder = amount - allocated;
  if (remainder > 0 && targets.length > 0) {
    let top = targets[0];
    for (let i = 1; i < targets.length; i++) {
      if (targets[i].desired > top.desired) {
        top = targets[i];
      }
    }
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

  const baseRate = resolveEdge(edge, ctx);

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
  const inVal = resolveEdge(incomingEdge, ctx);
  const outVal = resolveEdge(outgoingEdge, ctx);
  
  if (inVal <= 0) return 0;
  
  const activations = Math.floor(incomingAmount / inVal);
  return clampInt(activations * outVal);
}

function buildOutgoingAllocations(
  sourceNode: SimNode,
  amount: number,
  ctx: EngineTreeBuildContext,
  outgoingEdges: SimEdge[],
): Array<{ edge: SimEdge; amount: number; isTrigger: boolean }> {
  // Get current value of the source pool
  const state = ctx.nodeStates.get(sourceNode.id);
  let sourceValue: number | string = 0;
  if (state && state.type === "pool") {
    sourceValue = state.value;
  } else {
    sourceValue = (typeof sourceNode.data?.value === "number" || typeof sourceNode.data?.value === "string") ? sourceNode.data.value : 0;
  }

  const contextWrapper = getContextWrapper(ctx);

  const resourceEdges: SimEdge[] = [];
  const triggerEdges: SimEdge[] = [];
  for (let i = 0; i < outgoingEdges.length; i++) {
    const edge = outgoingEdges[i];
    if (isTriggerEdge(edge)) triggerEdges.push(edge);
    else resourceEdges.push(edge);
  }
  const allocations: Array<{
    edge: SimEdge;
    amount: number;
    isTrigger: boolean;
    isConditional?: boolean;
  }> = [];

  const sourceType = getNodeType(sourceNode);
  const isGate = sourceType === "gate";
  const isDeterministicGate = isGate && sourceNode.data?.gateType === "deterministic";

  if (isDeterministicGate) {
    const weightedProbEdges: Array<{ edge: SimEdge; weight: number }> = [];
    for (let i = 0; i < outgoingEdges.length; i++) {
      const edge = outgoingEdges[i];
      if (!isModifierEdge(edge) && (!isConditionalEdge(edge) || evaluateEdgeCondition(edge, sourceValue, "pool", contextWrapper))) {
        if (isProbabilisticEdge(edge)) {
          weightedProbEdges.push({ edge, weight: getEdgeWeight(edge, ctx) });
        }
      }
    }
    weightedProbEdges.sort((a, b) => b.weight - a.weight);
    let totalWeight = 0;
    for (let i = 0; i < weightedProbEdges.length; i++) {
      totalWeight += weightedProbEdges[i].weight;
    }
    const rand = getRandom(ctx) * totalWeight;
    let cumulative = 0;
    let selectedEdge: SimEdge | null = null;

    for (let i = 0; i < weightedProbEdges.length; i++) {
      cumulative += weightedProbEdges[i].weight;
      if (rand <= cumulative) {
        selectedEdge = weightedProbEdges[i].edge;
        break;
      }
    }

    if (selectedEdge) {
      allocations.push({
        edge: selectedEdge,
        amount: isTriggerEdge(selectedEdge) ? 1 : amount,
        isTrigger: isTriggerEdge(selectedEdge),
        isConditional: isConditionalEdge(selectedEdge)
      });
      if (ctx.missedEdges) {
        for (let i = 0; i < weightedProbEdges.length; i++) {
          if (weightedProbEdges[i].edge.id !== selectedEdge.id) {
            ctx.missedEdges.push(weightedProbEdges[i].edge.id);
          }
        }
      }
    } else if (ctx.missedEdges) {
      for (let i = 0; i < weightedProbEdges.length; i++) {
        ctx.missedEdges.push(weightedProbEdges[i].edge.id);
      }
    }
    return allocations;
  }

  for (let i = 0; i < triggerEdges.length; i++) {
    const edge = triggerEdges[i];
    if (isConditionalEdge(edge)) {
      if (!evaluateEdgeCondition(edge, sourceValue, "pool", contextWrapper)) {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        continue;
      }
    }
    if (isProbabilisticEdge(edge)) {
      const prob = getEdgeWeight(edge, ctx);
      const rand = getRandom(ctx);
      if (rand > prob) {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        continue;
      }
    }
    allocations.push({ edge, amount: 1, isTrigger: true, isConditional: isConditionalEdge(edge) });
  }

  const nonModifierEdges: SimEdge[] = [];
  const probabilisticEdges: SimEdge[] = [];
  for (let i = 0; i < resourceEdges.length; i++) {
    const edge = resourceEdges[i];
    if (isConditionalEdge(edge)) {
      if (!evaluateEdgeCondition(edge, sourceValue, "pool", contextWrapper)) {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        continue;
      }
    }
    if (isModifierEdge(edge)) {
      applyModifierEdge(sourceNode, edge, ctx);
      continue;
    }
    nonModifierEdges.push(edge);
    if (isProbabilisticEdge(edge)) {
      probabilisticEdges.push(edge);
    }
  }

  if (nonModifierEdges.length === 0) {
    return allocations;
  }

  if (probabilisticEdges.length > 0) {
    const weightedEdges = probabilisticEdges.map((edge) => ({
      edge,
      weight: getEdgeWeight(edge, ctx),
    }));
    weightedEdges.sort((a, b) => b.weight - a.weight);
    let remainingAmount = amount;

    if (isGate) {
      let totalWeight = 0;
      for (let i = 0; i < weightedEdges.length; i++) {
        totalWeight += weightedEdges[i].weight;
      }
      for (let unit = 0; unit < amount; unit++) {
        const rand = getRandom(ctx) * totalWeight;
        let cumulative = 0;
        let selectedEdge: SimEdge | null = null;

        for (let i = 0; i < weightedEdges.length; i++) {
          cumulative += weightedEdges[i].weight;
          if (rand <= cumulative) {
            selectedEdge = weightedEdges[i].edge;
            break;
          }
        }

        if (selectedEdge) {
          const desired = remainingAmount;
          const toTake = Math.min(Math.max(0, desired), 1);
          if (toTake > 0) {
            allocations.push({ edge: selectedEdge, amount: toTake, isTrigger: false, isConditional: isConditionalEdge(selectedEdge) });
            remainingAmount -= toTake;
          }
          if (ctx.missedEdges) {
            for (let i = 0; i < weightedEdges.length; i++) {
              if (weightedEdges[i].edge.id !== selectedEdge.id) {
                ctx.missedEdges.push(weightedEdges[i].edge.id);
              }
            }
          }
        } else if (ctx.missedEdges) {
          for (let i = 0; i < weightedEdges.length; i++) {
            ctx.missedEdges.push(weightedEdges[i].edge.id);
          }
        }
      }
      return allocations;
    }

    for (let i = 0; i < weightedEdges.length; i++) {
      const { edge, weight: prob } = weightedEdges[i];
      if (remainingAmount <= 0) {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        continue;
      }
      const rand = getRandom(ctx);
      if (rand <= prob) {
        let desired = remainingAmount;
        if (sourceType === "pool") {
          desired = resolveEdge(edge, ctx);
        } else if (sourceType === "source") {
          desired = amount;
        }
        const toTake = Math.min(Math.max(0, desired), remainingAmount);
        if (toTake > 0) {
          allocations.push({ edge, amount: toTake, isTrigger: false, isConditional: isConditionalEdge(edge) });
          remainingAmount -= toTake;
        } else {
          if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        }
      } else {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
      }
    }
    return allocations;
  }

  if (sourceType === "source") {
    nonModifierEdges.forEach((edge) => {
      allocations.push({ edge, amount: clampInt(amount), isTrigger: false, isConditional: isConditionalEdge(edge) });
    });
    return allocations;
  }

  if (sourceType === "pool") {
    const targets: Array<{ edge: SimEdge; desired: number }> = new Array(nonModifierEdges.length);
    let totalDesired = 0;
    for (let i = 0; i < nonModifierEdges.length; i++) {
      const edge = nonModifierEdges[i];
      const desired = edge.data?.value === "all" ? Infinity : resolveEdge(edge, ctx);
      targets[i] = { edge, desired };
      totalDesired += desired;
    }
    const actualAmount = Math.min(amount, totalDesired);
    const allocated = splitProportionally(actualAmount, targets);

    nonModifierEdges.forEach((edge) => {
      const share = allocated.get(edge.id) ?? 0;
      if (share > 0) allocations.push({ edge, amount: share, isTrigger: false, isConditional: isConditionalEdge(edge) });
    });
    return allocations;
  }

  const shares = splitEqually(amount, nonModifierEdges.length);
  nonModifierEdges.forEach((edge, idx) => {
    const share = shares[idx] ?? 0;
    if (share > 0) allocations.push({ edge, amount: share, isTrigger: false, isConditional: isConditionalEdge(edge) });
  });

  return allocations;
}

function getReadyDelayCount(state: NodeState | undefined): number {
  if (!state || state.type !== "delay") return 0;
  let count = 0;
  for (let i = 0; i < state.buffer.length; i++) {
    const entry = state.buffer[i];
    if (entry.remainingSteps <= 0 && entry.amount > 0) count++;
  }
  return count;
}
export function generateTasksFromNode(
  sourceNode: SimNode,
  amount: number,
  priority: TreeNodePriority,
  ctx: EngineTreeBuildContext,
  ancestry: string[],
  path: string,
  depth: number,
  parentTreeId?: string,
): PendingTransferTask[] {
  let finalAmount = amount;
  if (getNodeType(sourceNode) === "pool") {
    const srcState = ctx.nodeStates.get(sourceNode.id);
    if (srcState && srcState.type === "pool") {
      finalAmount = Math.min(amount, srcState.value);
    }
  }

  const outgoingEdges = getOutgoingEdges(ctx, sourceNode.id);
  if (outgoingEdges.length === 0) return [];

  const allocations = buildOutgoingAllocations(
    sourceNode,
    finalAmount,
    ctx,
    outgoingEdges,
  );
  if (allocations.length === 0) return [];

  if (allocations.length === 1) {
    const alloc = allocations[0];
    const edge = alloc.edge;
    const targetNode = ctx.graph.nodes.get(edge.target);
    if (!targetNode) return [];
    let taskAmount = alloc.amount;
    if ((ctx.nodeTypes?.get(targetNode.id) ?? getNodeType(targetNode)) === "consumer") {
      const limit = resolveEdge(edge, ctx);
      taskAmount = Math.min(taskAmount, Math.max(1, Math.floor(limit)));
    }
    return [
      {
        sourceId: sourceNode.id,
        targetId: targetNode.id,
        edgeId: edge.id,
        amount: taskAmount,
        priority,
        skipWithdraw: false,
        isTrigger: isTriggerEdge(edge),
        depth,
        ancestry,
        path,
        parentTreeId,
      },
    ];
  }

  const edgeAmountMap = new Map<string, { edge: SimEdge; amount: number }>();
  for (let i = 0; i < allocations.length; i++) {
    const alloc = allocations[i];
    const existing = edgeAmountMap.get(alloc.edge.id);
    if (existing) {
      existing.amount += alloc.amount;
    } else {
      edgeAmountMap.set(alloc.edge.id, { edge: alloc.edge, amount: alloc.amount });
    }
  }

  const tasks: PendingTransferTask[] = [];
  for (const { edge, amount: totalAmount } of edgeAmountMap.values()) {
    const targetNode = ctx.graph.nodes.get(edge.target);
    if (!targetNode) continue;

    let taskAmount = totalAmount;
    if ((ctx.nodeTypes?.get(targetNode.id) ?? getNodeType(targetNode)) === "consumer") {
      const limit = resolveEdge(edge, ctx);
      taskAmount = Math.min(totalAmount, Math.max(1, Math.floor(limit)));
    }

    tasks.push({
      sourceId: sourceNode.id,
      targetId: targetNode.id,
      edgeId: edge.id,
      amount: taskAmount,
      priority,
      skipWithdraw: false,
      isTrigger: isTriggerEdge(edge),
      depth,
      ancestry,
      path,
      parentTreeId,
    });
  }
  return tasks;
}

export function generateTasksFromSource(
  node: SimNode,
  priority: TreeNodePriority,
  ctx: EngineTreeBuildContext,
  ancestry: string[],
  path: string,
  depth: number,
  parentTreeId?: string,
): PendingTransferTask[] {
  const nodeType = ctx.nodeTypes?.get(node.id) ?? getNodeType(node);
  const rawOutgoing = getOutgoingEdges(ctx, node.id);
  const skipConditional = depth === 0 && nodeType === "pool";
  let hasActiveOutgoing = false;
  let generatedAmount = 0;

  for (let i = 0; i < rawOutgoing.length; i++) {
    const e = rawOutgoing[i];
    if (isModifierEdge(e)) continue;
    if (skipConditional && isConditionalEdge(e) && !isTriggerEdge(e)) continue;
    hasActiveOutgoing = true;
    break;
  }
  if (!hasActiveOutgoing) return [];

  const tasks: PendingTransferTask[] = [];
  if (nodeType === "pool" && depth === 0) {
    const incoming = getIncomingEdges(ctx, node.id);
    for (let i = 0; i < incoming.length; i++) {
      if (isTriggerEdge(incoming[i])) {
        return tasks;
      }
    }
  }

  if (nodeType === "delay" && depth === 0) {
    const state = ctx.nodeStates.get(node.id);
    if (state && state.type === "delay") {
      for (let i = 0; i < state.buffer.length; i++) {
        const entry = state.buffer[i];
        if (entry.remainingSteps <= 0 && entry.amount > 0) {
          const entryTasks = generateTasksFromNode(node, entry.amount, priority, ctx, ancestry, path, depth, parentTreeId);
          for (let j = 0; j < entryTasks.length; j++) {
            entryTasks[j].bufferEntryId = entry.id;
            tasks.push(entryTasks[j]);
          }
        }
      }
    }
    return tasks;
  }

  for (let i = 0; i < rawOutgoing.length; i++) {
    const e = rawOutgoing[i];
    if (isModifierEdge(e) || isTriggerEdge(e)) continue;
    if (skipConditional && isConditionalEdge(e)) continue;
    const amt = getEdgeGenerationAmount(node, e, ctx);
    if (amt > generatedAmount) generatedAmount = amt;
  }

  if (generatedAmount > 0) {
    return generateTasksFromNode(node, generatedAmount, priority, ctx, ancestry, path, depth, parentTreeId);
  }

  return tasks;
}

export function generateRootTasks(
  ctx: EngineTreeBuildContext,
): PendingTransferTask[] {
  const allNodes = ctx.allNodes || Array.from(ctx.graph.nodes.values());
  const tasks: PendingTransferTask[] = [];

  const allPools = ctx.poolNodes ?? allNodes.filter((n) => (ctx.nodeTypes?.get(n.id) ?? getNodeType(n)) === "pool");
  const contextWrapper = getContextWrapper(ctx);

  // PHASE 1: Top priority to conditional edges from pools
  for (const pool of allPools) {
    const s = ctx.nodeStates.get(pool.id);
    const poolValue = s && s.type === "pool" ? s.value : (typeof pool.data?.value === "number" ? pool.data.value : 0);

    if (poolValue > 0) {
      const poolOutgoing = getOutgoingEdges(ctx, pool.id);
      const validCondEdges: SimEdge[] = [];
      for (let i = 0; i < poolOutgoing.length; i++) {
        const edge = poolOutgoing[i];
        if (!isConditionalEdge(edge) || isTriggerEdge(edge) || isModifierEdge(edge)) continue;
        if (evaluateEdgeCondition(edge, poolValue, "pool", contextWrapper)) {
          validCondEdges.push(edge);
        } else {
          if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        }
      }

      if (validCondEdges.length > 0) {
        const targets: Array<{ edge: SimEdge; desired: number }> = new Array(validCondEdges.length);
        let totalDesired = 0;
        for (let i = 0; i < validCondEdges.length; i++) {
          const edge = validCondEdges[i];
          const desired = edge.data?.value === "all" ? Infinity : resolveEdge(edge, ctx);
          targets[i] = { edge, desired };
          totalDesired += desired;
        }
        const actualAmount = Math.min(poolValue, totalDesired);
        const allocated = splitProportionally(actualAmount, targets);

        for (let i = 0; i < validCondEdges.length; i++) {
          const edge = validCondEdges[i];
          const share = allocated.get(edge.id) ?? 0;
          if (share > 0) {
            const targetNode = ctx.graph.nodes.get(edge.target);
            if (targetNode) {
              tasks.push({
                sourceId: pool.id,
                targetId: targetNode.id,
                edgeId: edge.id,
                amount: share,
                priority: -1 as TreeNodePriority,
                skipWithdraw: false,
                isTrigger: false,
                depth: 0,
                ancestry: [pool.id],
                path: `cond_root:${pool.id}`,
              });
            }
          }
        }
      }
    }
  }

  let incomingTriggerSet = ctx.nodesWithIncomingTrigger;
  if (!incomingTriggerSet) {
    const allEdges = ctx.allEdges || Array.from(ctx.graph.edges.values());
    incomingTriggerSet = new Set<string>();
    for (let i = 0; i < allEdges.length; i++) {
      const edge = allEdges[i];
      if (isTriggerEdge(edge)) {
        incomingTriggerSet.add(edge.target);
      }
    }
  }

  const candidateNodes = ctx.candidateRootNodes ?? allNodes;
  const roots: SimNode[] = [];
  const rootIds = new Set<string>();
  for (let nIdx = 0; nIdx < candidateNodes.length; nIdx++) {
    const node = candidateNodes[nIdx];
    const type = ctx.nodeTypes?.get(node.id) ?? getNodeType(node);
    if (type === "source" && node.data?.distributionType !== "deterministic") {
      roots.push(node);
      rootIds.add(node.id);
      continue;
    }
    if (type !== "pool" && type !== "source" && type !== "delay") continue;
    if (incomingTriggerSet.has(node.id)) continue;

    const state = ctx.nodeStates.get(node.id);
    if (type === "delay") {
      if (getReadyDelayCount(state) > 0) {
        roots.push(node);
        rootIds.add(node.id);
      }
      continue;
    }

    const value = state && state.type === "pool" ? state.value : (typeof node.data?.value === "number" ? node.data.value : 0);
    if (type === "pool") {
      if (value > 0) {
        roots.push(node);
        rootIds.add(node.id);
      }
      continue;
    }

    const outgoing = getOutgoingEdges(ctx, node.id);
    let totalDesired = 0;
    for (let i = 0; i < outgoing.length; i++) {
      const e = outgoing[i];
      if (!isModifierEdge(e)) {
        totalDesired += isTriggerEdge(e) ? 1 : resolveEdge(e, ctx);
      }
    }
    if (totalDesired > 0 && value > 0) {
      roots.push(node);
      rootIds.add(node.id);
    }
  }

  for (const pool of allPools) {
    if (rootIds.has(pool.id)) continue; // Roots generate their own triggers via generateTasksFromSource

    const s = ctx.nodeStates.get(pool.id);
    const poolVal = s && s.type === "pool" ? s.value : (typeof pool.data?.value === "number" ? pool.data.value : 0);
    if (poolVal <= 0) continue;

    const poolOutgoing = getOutgoingEdges(ctx, pool.id);
    for (let i = 0; i < poolOutgoing.length; i++) {
      const tEdge = poolOutgoing[i];
      if (!isTriggerEdge(tEdge)) continue;
      if (isConditionalEdge(tEdge)) {
        if (!evaluateEdgeCondition(tEdge, poolVal, "pool", contextWrapper)) {
          if (ctx.missedEdges) ctx.missedEdges.push(tEdge.id);
          continue;
        }
      }
      if (isProbabilisticEdge(tEdge)) {
        const prob = getEdgeWeight(tEdge, ctx);
        const rand = getRandom(ctx);
        if (rand > prob) {
          if (ctx.missedEdges) ctx.missedEdges.push(tEdge.id);
          continue;
        }
      }
      const targetChild = ctx.graph.nodes.get(tEdge.target);
      if (targetChild) {
        tasks.push({
          sourceId: pool.id,
          targetId: targetChild.id,
          edgeId: tEdge.id,
          amount: 1,
          priority: 0 as TreeNodePriority,
          skipWithdraw: true,
          isTrigger: true,
          depth: 0,
          ancestry: [pool.id],
          path: `root:${pool.id}`,
        });
      }
    }
  }

  for (const root of roots) {
    tasks.push(...generateTasksFromSource(root, 0 as TreeNodePriority, ctx, [root.id], `root:${root.id}`, 0));
  }
  return tasks;
}
export function processWaveTask(
  task: PendingTransferTask,
  ctx: EngineTreeBuildContext
): { treeNode: TransferTreeNode | null, nextTasks: PendingTransferTask[] } {
  const sourceNode = ctx.graph.nodes.get(task.sourceId);
  const targetNode = ctx.graph.nodes.get(task.targetId);
  const edge = ctx.graph.edges.get(task.edgeId);
  
  if (!sourceNode || !targetNode || !edge) return { treeNode: null, nextTasks: [] };

  if (isConditionalEdge(edge)) {
    const srcState = ctx.nodeStates.get(sourceNode.id);
    const srcValue = srcState && srcState.type === "pool" ? srcState.value : (typeof sourceNode.data?.value === "number" ? sourceNode.data.value : 0);
    const contextWrapper = getContextWrapper(ctx);
    if (!evaluateEdgeCondition(edge, srcValue, ctx.nodeTypes?.get(sourceNode.id) ?? getNodeType(sourceNode), contextWrapper)) {
      if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
      return { treeNode: null, nextTasks: [] };
    }
  }

  // Mutate cloned nodeStates so subsequent tasks in the same wave see the updated state
  if (!task.isTrigger) {
    if (!task.skipWithdraw) {
      const srcState = ctx.nodeStates.get(task.sourceId);
      if (srcState && srcState.type === "pool") {
        srcState.value = Math.max(0, srcState.value - task.amount);
      }
    }
    const tgtState = ctx.nodeStates.get(task.targetId);
    if (tgtState && tgtState.type === "pool") {
      tgtState.value += task.amount;
    }
  }
  
  const targetType = getNodeType(targetNode);
  const treeNode: TransferTreeNode = {
    id: makeTreeNodeId(task.sourceId, task.targetId, task.edgeId, task.path),
    sourceId: task.sourceId,
    targetId: task.targetId,
    edgeId: task.edgeId,
    amount: task.amount,
    priority: task.priority,
    skipWithdraw: task.skipWithdraw,
    isTrigger: task.isTrigger,
    children: [],
    sourceType: getNodeType(sourceNode),
    targetType,
    edgeBlock: String(edge.data?.edgeBlock ?? EdgeBlock.Resource),
    edgeSubtype: String(edge.data?.edgeSubtype ?? EdgeSubtype.Default),
    path: task.path,
    bufferEntryId: task.bufferEntryId,
    conditionOperator: typeof edge.data?.conditionOperator === "string" ? edge.data.conditionOperator : undefined,
    conditionValue: typeof edge.data?.conditionValue === "string" ? edge.data.conditionValue : undefined,
    conditionMode: typeof edge.data?.conditionMode === "string" ? edge.data.conditionMode : undefined,
  };

  let ancestryHits = 0;
  for (let i = 0; i < task.ancestry.length; i++) {
    if (task.ancestry[i] === targetNode.id) {
      ancestryHits++;
      if (ancestryHits > 100) {
        return { treeNode, nextTasks: [] };
      }
    }
  }

  const nextAncestry = [...task.ancestry, targetNode.id];
  const nextTasks: PendingTransferTask[] = [];

  if (targetType === "consumer") {
    treeNode.skipWithdraw = false;
    return { treeNode, nextTasks };
  }

  if (targetType === "delay" || targetType === "end") {
    return { treeNode, nextTasks };
  }

  if (targetType === "converter") {
    const allConverterOut = getOutgoingEdges(ctx, targetNode.id);
    const triggerEdges: SimEdge[] = [];
    for (let i = 0; i < allConverterOut.length; i++) {
      const outEdge = allConverterOut[i];
      if (isTriggerEdge(outEdge)) {
        triggerEdges.push(outEdge);
        continue;
      }
      if (isModifierEdge(outEdge)) continue;
      const outAmount = getConverterOutgoingAmountForEdge(targetNode, edge, outEdge, task.amount, ctx);
      if (outAmount > 0) {
        const targetChild = ctx.graph.nodes.get(outEdge.target);
        if (targetChild) {
          nextTasks.push({
            sourceId: targetNode.id,
            targetId: targetChild.id,
            edgeId: outEdge.id,
            amount: outAmount,
            priority: task.priority,
            skipWithdraw: false,
            isTrigger: false,
            depth: task.depth + 1,
            ancestry: nextAncestry,
            path: task.path,
            parentTreeId: treeNode.id,
          });
        }
      }
    }
    for (let i = 0; i < triggerEdges.length; i++) {
      const trigEdge = triggerEdges[i];
      const targetChild = ctx.graph.nodes.get(trigEdge.target);
      if (targetChild) {
        nextTasks.push({
          sourceId: targetNode.id,
          targetId: targetChild.id,
          edgeId: trigEdge.id,
          amount: 1,
          priority: task.priority,
          skipWithdraw: true,
          isTrigger: true,
          depth: task.depth + 1,
          ancestry: nextAncestry,
          path: task.path,
          parentTreeId: treeNode.id,
        });
      }
    }
    return { treeNode, nextTasks };
  }

  if (targetType === "trigger") {
    const triggerEdges = getOutgoingEdges(ctx, targetNode.id);
    for (const trigEdge of triggerEdges) {
      if (isProbabilisticEdge(trigEdge)) {
        const prob = getEdgeWeight(trigEdge, ctx);
        if (getRandom(ctx) > prob) {
          ctx.missedEdges?.push(trigEdge.id);
          continue;
        }
      }
      const targetChild = ctx.graph.nodes.get(trigEdge.target);
      if (targetChild) {
        nextTasks.push({
          sourceId: targetNode.id,
          targetId: targetChild.id,
          edgeId: trigEdge.id,
          amount: 1,
          priority: task.priority,
          skipWithdraw: true,
          isTrigger: true,
          depth: task.depth + 1,
          ancestry: nextAncestry,
          path: task.path,
          parentTreeId: treeNode.id,
        });
      }
    }

    const targetNodeId = targetNode.data?.triggerEvent;
    if (typeof targetNodeId === "string" && targetNodeId.trim() !== "") {
      const targetSourceNode = ctx.graph.nodes.get(targetNodeId);
      if (targetSourceNode && getNodeType(targetSourceNode) === "source") {
        const isDeterministic = String(targetSourceNode.data?.distributionType ?? "temporal").toLowerCase() === "deterministic";
        if (isDeterministic) {
          nextTasks.push(...generateTasksFromSource(targetSourceNode, task.priority, ctx, nextAncestry, task.path, task.depth + 1, treeNode.id));
        }
      }
    }
    return { treeNode, nextTasks };
  }

  if (targetType === "source") {
    nextTasks.push(...generateTasksFromSource(targetNode, task.priority, ctx, nextAncestry, task.path, task.depth + 1, treeNode.id));
    return { treeNode, nextTasks };
  }

  nextTasks.push(...generateTasksFromNode(targetNode, task.amount, task.priority, ctx, nextAncestry, task.path, task.depth + 1, treeNode.id));
  return { treeNode, nextTasks };
}



export function groupTreesByPriority(
  trees: TransferTreeNode[],
): TransferTreeNode[][] {
  if (trees.length === 0) return [];
  if (trees.length === 1) return [[trees[0]]];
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