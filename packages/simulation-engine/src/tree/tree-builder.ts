import { EdgeBlock, EdgeSubtype, PendingTransferTask } from "@tula/shared-types";
import { evaluateEdgeCondition } from "../core/edge-strategies/condition-utils";
import { resolveParameterValue } from "../core/edge-strategies/parameter-resolver";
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

function getNodesByNameCached(ctx: EngineTreeBuildContext, name: string): Array<{ id: string; state: NodeState | undefined }> {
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

function resolveEdge(edge: SimEdge, ctx: EngineTreeBuildContext): number {
  let resolveParam: undefined | ((paramName: string) => number | undefined) = undefined;
  if (ctx.parameters) {
    const getPoolValue = (id: string) => {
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
    resolveParam = (paramName: string) => resolveParameterValue(paramName, ctx.parameters!, getPoolValue);
  }
  return resolveEdgeValue(
    edge,
    ctx.allEdges || Array.from(ctx.graph.edges.values()),
    ctx.allNodes || Array.from(ctx.graph.nodes.values()),
    new Set(),
    new Map(),
    resolveParam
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

function getEdgeWeight(edge: SimEdge, ctx: EngineTreeBuildContext): number {
  const data = edge.data ?? {};
  const explicit = data.probabilityValue ?? data.probability;

  if (typeof explicit === 'string' && ctx.parameters) {
    const getPoolValue = (id: string) => {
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
    const val = resolveParameterValue(explicit, ctx.parameters, getPoolValue);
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

  const contextWrapper = {
    getNodeState: (id: string) => ctx.nodeStates.get(id),
    getNode: (id: string) => ctx.graph.nodes.get(id),
    getNodesByName: (name: string) => getNodesByNameCached(ctx, name),
    parameters: ctx.parameters,
  };

  const resourceEdges = outgoingEdges.filter((edge) => !isTriggerEdge(edge));
  const triggerEdges = outgoingEdges.filter(isTriggerEdge);
  const allocations: Array<{
    edge: SimEdge;
    amount: number;
    isTrigger: boolean;
    isConditional?: boolean;
  }> = [];

  const isGate = getNodeType(sourceNode) === "gate";
  const isDeterministicGate = isGate && sourceNode.data?.gateType === "deterministic";

  if (isDeterministicGate) {
    const validEdges = outgoingEdges.filter(edge => !isModifierEdge(edge) && (!isConditionalEdge(edge) || evaluateEdgeCondition(edge, sourceValue, "pool", contextWrapper)));
    const probabilisticEdges = validEdges.filter(isProbabilisticEdge);
    const sortedEdges = [...probabilisticEdges].sort((a, b) => getEdgeWeight(b, ctx) - getEdgeWeight(a, ctx));
    const totalWeight = sortedEdges.reduce((sum, e) => sum + getEdgeWeight(e, ctx), 0);
    const rand = getRandom(ctx) * totalWeight;
    let cumulative = 0;
    let selectedEdge: SimEdge | null = null;

    for (const edge of sortedEdges) {
      cumulative += getEdgeWeight(edge, ctx);
      if (rand <= cumulative) {
        selectedEdge = edge;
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
      sortedEdges.forEach(e => {
        if (e.id !== selectedEdge?.id && ctx.missedEdges) ctx.missedEdges.push(e.id);
      });
    } else {
      sortedEdges.forEach(e => { if (ctx.missedEdges) ctx.missedEdges.push(e.id); });
    }
    return allocations;
  }

  const validTriggerEdges = triggerEdges.filter(edge => {
    if (isConditionalEdge(edge)) {
      if (!evaluateEdgeCondition(edge, sourceValue, "pool", contextWrapper)) {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        return false;
      }
    }
    return true;
  });

  for (const edge of validTriggerEdges) {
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

  const validResourceEdges = resourceEdges.filter(edge => {
    if (isConditionalEdge(edge)) {
      if (!evaluateEdgeCondition(edge, sourceValue, "pool", contextWrapper)) {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        return false;
      }
    }
    return true;
  });

  // ---- Modifiers: apply immediately and exclude from resourceEdges ----
  const modifierEdges = validResourceEdges.filter(isModifierEdge);
  for (const edge of modifierEdges) {
    applyModifierEdge(sourceNode, edge, ctx);
  }
  const nonModifierEdges = validResourceEdges.filter(
    (edge) => !isModifierEdge(edge)
  );

  if (nonModifierEdges.length === 0) {
    return allocations;
  }

  const probabilisticEdges = nonModifierEdges.filter(isProbabilisticEdge);
  if (probabilisticEdges.length > 0) {
    const sortedEdges = [...probabilisticEdges].sort(
      (a, b) => getEdgeWeight(b, ctx) - getEdgeWeight(a, ctx)
    );
    let remainingAmount = amount;
    const allEdges = ctx.allEdges || Array.from(ctx.graph.edges.values());
    const allNodes = ctx.allNodes || Array.from(ctx.graph.nodes.values());
    const isGate = getNodeType(sourceNode) === "gate";

    if (isGate) {
      const totalWeight = sortedEdges.reduce((sum, e) => sum + getEdgeWeight(e, ctx), 0);
      for (let unit = 0; unit < amount; unit++) {
        const rand = getRandom(ctx) * totalWeight;
        let cumulative = 0;
        let selectedEdge = null;

        for (const edge of sortedEdges) {
          cumulative += getEdgeWeight(edge, ctx);
          if (rand <= cumulative) {
            selectedEdge = edge;
            break;
          }
        }

        if (selectedEdge) {
          let desired = remainingAmount;
          if (getNodeType(sourceNode) === "pool") {
            desired = resolveEdge(selectedEdge, ctx);
          }
          const toTake = Math.min(Math.max(0, desired), 1);
          if (toTake > 0) {
            allocations.push({ edge: selectedEdge, amount: toTake, isTrigger: false, isConditional: isConditionalEdge(selectedEdge) });
            remainingAmount -= toTake;
          }
          sortedEdges.forEach(e => {
            if (e.id !== selectedEdge.id && ctx.missedEdges) ctx.missedEdges.push(e.id);
          });
        } else {
          sortedEdges.forEach(e => { if (ctx.missedEdges) ctx.missedEdges.push(e.id); });
        }
      }
      return allocations;
    }

    for (let i = 0; i < sortedEdges.length; i++) {
      const edge = sortedEdges[i];
      if (remainingAmount <= 0) {
        if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
        continue;
      }
      const prob = getEdgeWeight(edge, ctx);
      const rand = getRandom(ctx);
      if (rand <= prob) {
        let desired = remainingAmount;
        if (getNodeType(sourceNode) === "pool") {
           desired = resolveEdge(edge, ctx);
        } else if (getNodeType(sourceNode) === "source") {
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

  if (getNodeType(sourceNode) === "source") {
    nonModifierEdges.forEach((edge) => {
      allocations.push({ edge, amount: clampInt(amount), isTrigger: false, isConditional: isConditionalEdge(edge) });
    });
    return allocations;
  }

  if (getNodeType(sourceNode) === "pool") {
    const edgeDesired = nonModifierEdges.map(edge => {
      if (edge.data?.value === "all") return Infinity;
      return resolveEdge(edge, ctx);
    });
    const targets = nonModifierEdges.map((edge, idx) => ({ edge, desired: edgeDesired[idx] }));
    const totalDesired = targets.reduce((sum, t) => sum + t.desired, 0);
    const actualAmount = Math.min(amount, totalDesired);
    const allocated = splitProportionally(actualAmount, targets);

    nonModifierEdges.forEach((edge) => {
      const share = allocated.get(edge.id) ?? 0;
      if (share > 0) allocations.push({ edge, amount: share, isTrigger: false, isConditional: isConditionalEdge(edge) });
    });
    return allocations;
  }

  if (getNodeType(sourceNode) === "gate" && sourceNode.data?.gateType === "deterministic") {
    if (nonModifierEdges.length > 0) {
      allocations.push({ edge: nonModifierEdges[0], amount, isTrigger: false, isConditional: isConditionalEdge(nonModifierEdges[0]) });
      nonModifierEdges.slice(1).forEach(e => { if (ctx.missedEdges) ctx.missedEdges.push(e.id); });
    }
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
  return state.buffer.filter(
    (entry) => entry.remainingSteps <= 0 && entry.amount > 0,
  ).length;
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

  const edgeAmountMap = new Map<string, number>();
  for (const alloc of allocations) {
    const existing = edgeAmountMap.get(alloc.edge.id) ?? 0;
    edgeAmountMap.set(alloc.edge.id, existing + alloc.amount);
  }

  const tasks: PendingTransferTask[] = [];
  for (const [edgeId, totalAmount] of edgeAmountMap.entries()) {
    const edge = outgoingEdges.find(e => e.id === edgeId);
    if (!edge) continue;
    const targetNode = ctx.graph.nodes.get(edge.target);
    if (!targetNode) continue;
    
    let finalAmount = totalAmount;
    if (getNodeType(targetNode) === "consumer") {
      const limit = resolveEdge(edge, ctx);
      finalAmount = Math.min(totalAmount, Math.max(1, Math.floor(limit)));
    }

    tasks.push({
      sourceId: sourceNode.id,
      targetId: targetNode.id,
      edgeId: edge.id,
      amount: finalAmount,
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
  let outgoingEdges = getOutgoingEdges(ctx, node.id).filter(e => !isModifierEdge(e));
  if (depth === 0 && getNodeType(node) === "pool") {
    outgoingEdges = outgoingEdges.filter(e => !(isConditionalEdge(e) && !isTriggerEdge(e)));
  }
  if (outgoingEdges.length === 0) return [];

  const triggerEdges = outgoingEdges.filter(e => {
    const targetNode = ctx.graph.nodes.get(e.target);
    return isTriggerEdge(e) || (targetNode && getNodeType(targetNode) === "trigger");
  });
  
  const nonModifierEdges = outgoingEdges.filter(e => !isModifierEdge(e) && (getNodeType(node) !== "pool" || !isTriggerEdge(e)));
  const tasks: PendingTransferTask[] = [];
  if (getNodeType(node) === "pool") {
    if (depth === 0) {
      const allEdges = ctx.allEdges || Array.from(ctx.graph.edges.values());
      let isAutomatic = true;
      for (const edge of allEdges) {
        if (edge.target === node.id && isTriggerEdge(edge)) {
          isAutomatic = false;
          break;
        }
      }
      if (!isAutomatic) {
        return tasks;
      }
    }
  }

  if (getNodeType(node) === "delay" && depth === 0) {
    const state = ctx.nodeStates.get(node.id);
    if (state && state.type === "delay") {
      const readyBuffer = state.buffer.filter(b => b.remainingSteps <= 0 && b.amount > 0);
      for (const entry of readyBuffer) {
        if (entry.amount > 0) {
          const entryTasks = generateTasksFromNode(node, entry.amount, priority, ctx, ancestry, path, depth, parentTreeId);
          for (const t of entryTasks) {
            t.bufferEntryId = entry.id;
          }
          tasks.push(...entryTasks);
        }
      }
    }
    return tasks;
  }

  const resourceEdges = outgoingEdges.filter(e => !isTriggerEdge(e));
  let generatedAmount = 0;
  if (resourceEdges.length > 0) {
    const edgeAmounts = resourceEdges.map(e => getEdgeGenerationAmount(node, e, ctx));
    generatedAmount = Math.max(...edgeAmounts, 0);
  }

  if (generatedAmount > 0) {
    tasks.push(...generateTasksFromNode(node, generatedAmount, priority, ctx, ancestry, path, depth, parentTreeId));
  }

  return tasks;
}

export function generateRootTasks(
  ctx: EngineTreeBuildContext,
): PendingTransferTask[] {
  const allNodes = ctx.allNodes || Array.from(ctx.graph.nodes.values());
  const allEdges = ctx.allEdges || Array.from(ctx.graph.edges.values());
  
  const tasks: PendingTransferTask[] = [];

  // Evaluate continuous triggers for ALL pools
  const allPools = allNodes.filter(n => getNodeType(n) === "pool");
  const contextWrapper = {
    getNodeState: (id: string) => ctx.nodeStates.get(id),
    getNode: (id: string) => ctx.graph.nodes.get(id),
    getNodesByName: (name: string) => getNodesByNameCached(ctx, name),
    parameters: ctx.parameters,
  };

  // PHASE 1: Top priority to conditional edges from pools
  for (const pool of allPools) {
    const s = ctx.nodeStates.get(pool.id);
    const poolValue = s && s.type === "pool" ? s.value : (typeof pool.data?.value === "number" ? pool.data.value : 0);
    
    if (poolValue > 0) {
      const outgoingCondEdges = allEdges.filter(e => e.source === pool.id && isConditionalEdge(e) && !isTriggerEdge(e) && !isModifierEdge(e));
      if (outgoingCondEdges.length > 0) {
        const condDesired = outgoingCondEdges.map(edge => {
            if (edge.data?.value === "all") return Infinity;
            return resolveEdge(edge, ctx);
        });
        
        const validCondEdges: SimEdge[] = [];
        const validCondDesired: number[] = [];
        outgoingCondEdges.forEach((edge, idx) => {
            if (evaluateEdgeCondition(edge, poolValue, "pool", contextWrapper)) {
                validCondEdges.push(edge);
                validCondDesired.push(condDesired[idx]);
            } else {
                if (ctx.missedEdges) ctx.missedEdges.push(edge.id);
            }
        });
        
        if (validCondEdges.length > 0) {
            const targets = validCondEdges.map((edge, idx) => ({ edge, desired: validCondDesired[idx] }));
            const totalDesired = targets.reduce((sum, t) => sum + t.desired, 0);
            const actualAmount = Math.min(poolValue, totalDesired);
            const allocated = splitProportionally(actualAmount, targets);
            
            validCondEdges.forEach((edge) => {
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
            });
        }
      }
    }
  }

  const unconditionalIncomingByNode = new Map<string, number>();
  for (const edge of allEdges) {
    if (isTriggerEdge(edge)) {
      unconditionalIncomingByNode.set(edge.target, (unconditionalIncomingByNode.get(edge.target) ?? 0) + 1);
    }
  }

    const roots = allNodes.filter((node) => {
    const type = getNodeType(node);
    if (type === "source" && node.data?.distributionType !== "deterministic") return true;
    if (type !== "pool" && type !== "source" && type !== "delay") return false;
    
    if ((unconditionalIncomingByNode.get(node.id) ?? 0) > 0) return false;
    
    const state = ctx.nodeStates.get(node.id);
    
    if (type === "delay") {
      return getReadyDelayCount(state) > 0;
    }
    
    const value = state && state.type === "pool" ? state.value : (typeof node.data?.value === "number" ? node.data.value : 0);
    
    if (type === "pool") {
      return value > 0;
    }

    const outgoing = allEdges.filter(e => e.source === node.id && !isModifierEdge(e));
    const totalDesired = outgoing.reduce((sum, e) => sum + (isTriggerEdge(e) ? 1 : resolveEdge(e, ctx)), 0);
    return (totalDesired > 0 && value > 0);
  });
  
  const rootIds = new Set(roots.map(r => r.id));

  for (const pool of allPools) {
    if (rootIds.has(pool.id)) continue; // Roots generate their own triggers via generateTasksFromSource

    const s = ctx.nodeStates.get(pool.id);
    const poolVal = s && s.type === "pool" ? s.value : (typeof pool.data?.value === "number" ? pool.data.value : 0);
    const triggerEdges = allEdges.filter(e => e.source === pool.id && isTriggerEdge(e));

    if (poolVal <= 0) continue;

    for (const tEdge of triggerEdges) {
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
    const contextWrapper = {
      getNodeState: (id: string) => ctx.nodeStates.get(id),
      getNode: (id: string) => ctx.graph.nodes.get(id),
      getNodesByName: (name: string) => getNodesByNameCached(ctx, name),
      parameters: ctx.parameters,
    };
    if (!evaluateEdgeCondition(edge, srcValue, getNodeType(sourceNode), contextWrapper)) {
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

  if (task.ancestry.filter((id: string) => id === targetNode.id).length > 100) {
    return { treeNode, nextTasks: [] };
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
    const outgoingEdges = getOutgoingEdges(ctx, targetNode.id).filter(e => !isModifierEdge(e) && !isTriggerEdge(e));
    for (const outEdge of outgoingEdges) {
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
    const triggerEdges = getOutgoingEdges(ctx, targetNode.id).filter(isTriggerEdge);
    for (const trigEdge of triggerEdges) {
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