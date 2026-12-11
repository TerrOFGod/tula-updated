import {
  BatchPoolStats,
  BatchSessionRunSummary,
  BatchSessionsResult,
  EdgeFlowStat,
  LogicalTickResult,
  PendingTransferTask,
  RngConfig,
  RunTicksResult,
  SimEdge,
  SimNode,
  TickBoundaryConfig,
  TickBoundaryReason,
  TickTraceMicroStep,
  TickTraceTransfer,
  TransferTreeNode,
  TreeCommitEvent,
} from '@tula/shared-types';
import { resolveAllEdgeValues, resolveEdgeValue } from '@tula/shared-utils';
import { TreeBasedEngine } from '../tree/tree-engine';
import { getNodeType } from '../utils';
import { resolveRandomProvider } from './seeded-rng';
import { inferDefaultTickBoundary, resolveTickPoolId } from './tick-boundary';

/**
 * Deterministic SplitMix32 hash deriving an independent positive 32-bit seed
 * from `(baseSeed, runIndex)` for parallel worker runs.
 */
export function deriveSessionSeed(baseSeed: number, runIndex: number): number {
  let z = ((Math.trunc(baseSeed) >>> 0) + Math.imul((Math.trunc(runIndex) >>> 0) + 1, 0x9e3779b9)) | 0;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b);
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35);
  const out = (z ^ (z >>> 16)) >>> 0;
  return out === 0 ? 1 : out;
}

interface PoolDescriptor {
  id: string;
  key: string;
}

function buildPoolDescriptors(nodes: SimNode[]): PoolDescriptor[] {
  const list: PoolDescriptor[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (getNodeType(n) !== 'pool') continue;
    const rawName = n.data?.name;
    const key = typeof rawName === 'string' && rawName.trim().length > 0 ? rawName.trim() : n.id;
    list.push({ id: n.id, key });
  }
  return list;
}

function collectPoolSnapshotFromEngine(
  engine: TreeBasedEngine,
  poolDescriptors: PoolDescriptor[]
): Record<string, number> {
  const snap: Record<string, number> = {};
  for (let i = 0; i < poolDescriptors.length; i++) {
    const { id, key } = poolDescriptors[i];
    const st = engine.getNodeState(id);
    snap[key] = st && st.type === 'pool' ? st.value : 0;
  }
  return snap;
}

function mergeConsumerTreesFast(
  trees: TransferTreeNode[],
  engine: TreeBasedEngine
): TransferTreeNode[] {
  const consumerMap = new Map<string, { amount: number; tree: TransferTreeNode }>();
  const otherTrees: TransferTreeNode[] = [];

  for (let i = 0; i < trees.length; i++) {
    const tree = trees[i];
    if (tree.targetType === 'consumer') {
      const key = `${tree.sourceId}->${tree.targetId}`;
      const existing = consumerMap.get(key);
      if (existing) {
        existing.amount += tree.amount;
      } else {
        consumerMap.set(key, { amount: tree.amount, tree: { ...tree } });
      }
    } else {
      otherTrees.push(tree);
    }
  }

  if (consumerMap.size === 0) return otherTrees;

  const merged: TransferTreeNode[] = [...otherTrees];
  const resolveIndex = engine.getResolveIndex();
  const allEdges = engine.getEdges();
  const allNodes = engine.getNodes();

  for (const { amount, tree } of consumerMap.values()) {
    const edge = engine.getEdge(tree.edgeId);
    let limit = 1;
    if (edge) {
      limit = resolveEdgeValue(edge, allEdges, allNodes, undefined, undefined, undefined, resolveIndex);
    }
    const capped = Math.min(amount, limit);
    if (capped > 0) {
      merged.push({ ...tree, amount: capped });
    }
  }
  return merged;
}

function removeAbortedTreesFast(
  trees: TransferTreeNode[],
  abortedEdges: string[]
): TransferTreeNode[] {
  const out: TransferTreeNode[] = [];
  for (let i = 0; i < trees.length; i++) {
    const tree = trees[i];
    if (tree.aborted) {
      if (tree.edgeId) abortedEdges.push(tree.edgeId);
      continue;
    }
    out.push({
      ...tree,
      children:
        tree.children && tree.children.length > 0
          ? removeAbortedTreesFast(tree.children, abortedEdges)
          : tree.children,
    });
  }
  return out;
}

function treeMentionsNode(trees: TransferTreeNode[], nodeId: string): boolean {
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    if (t.sourceId === nodeId || t.targetId === nodeId) return true;
    if (t.children && t.children.length > 0 && treeMentionsNode(t.children, nodeId)) {
      return true;
    }
  }
  return false;
}

function inspectComponentActivity(
  trees: TransferTreeNode[],
  componentNodeIds: Set<string>
): { touched: boolean; exited: boolean } {
  let touched = false;
  let exited = false;

  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    const srcIn = componentNodeIds.has(t.sourceId);
    const tgtIn = componentNodeIds.has(t.targetId);
    if (srcIn || tgtIn) touched = true;
    if (srcIn && !tgtIn) exited = true;

    if (t.children && t.children.length > 0) {
      const childRes = inspectComponentActivity(t.children, componentNodeIds);
      if (childRes.touched) touched = true;
      if (childRes.exited) exited = true;
    }
  }

  return { touched, exited };
}

function resolveMarkerId(nodes: SimNode[], config: TickBoundaryConfig): string | undefined {
  if (config.markerNodeId && nodes.some((n) => n.id === config.markerNodeId)) {
    return config.markerNodeId;
  }
  if (config.markerNodeName) {
    const targetName = config.markerNodeName.toLowerCase();
    const matched = nodes.find(
      (n) =>
        n.id.toLowerCase() === targetName ||
        String(n.data?.name ?? '').toLowerCase() === targetName
    );
    return matched?.id;
  }
  return undefined;
}

function getEnginePoolValue(engine: TreeBasedEngine, poolId: string | undefined): number {
  if (!poolId) return 0;
  const st = engine.getNodeState(poolId);
  return st && st.type === 'pool' ? st.value : 0;
}

export interface FastStepUntilBoundaryOptions {
  nodes: SimNode[];
  edges: SimEdge[];
  pendingTasks?: PendingTransferTask[];
  parameters?: any[];
  rng?: RngConfig;
  boundary?: TickBoundaryConfig;
  componentNodeIds?: string[];
  recordEvents?: boolean;
  recordTrace?: boolean;
  skipResolvedEdgeValues?: boolean;
}

export interface FastRunTicksOptions {
  nodes: SimNode[];
  edges: SimEdge[];
  ticks?: number;
  pendingTasks?: PendingTransferTask[];
  parameters?: any[];
  rng?: RngConfig;
  boundary?: TickBoundaryConfig;
  targetTickValue?: number;
  recordEvents?: boolean;
  skipResolvedEdgeValues?: boolean;
  skipStatePatches?: boolean;
  recordFlowStats?: boolean;
}

function accumulateTreeFlowStats(
  trees: TransferTreeNode[],
  stats: Map<string, EdgeFlowStat>
): void {
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    if (t.edgeId) {
      const existing = stats.get(t.edgeId);
      const amountDelta = t.isTrigger ? 0 : Math.max(0, Number(t.amount) || 0);
      if (existing) {
        existing.activations += 1;
        existing.totalAmount += amountDelta;
      } else {
        stats.set(t.edgeId, { activations: 1, totalAmount: amountDelta });
      }
    }
    if (t.children && t.children.length > 0) {
      accumulateTreeFlowStats(t.children, stats);
    }
  }
}

function collectTransfersFromTrees(
  trees: TransferTreeNode[],
  out: TickTraceTransfer[] = []
): TickTraceTransfer[] {
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    if (t.edgeId) {
      out.push({
        edgeId: t.edgeId,
        sourceId: t.sourceId,
        targetId: t.targetId,
        amount: t.amount,
        isTrigger: Boolean(t.isTrigger),
      });
    }
    if (t.children && t.children.length > 0) {
      collectTransfersFromTrees(t.children, out);
    }
  }
  return out;
}

function executeOneMicroStepOnEngine(params: {
  engine: TreeBasedEngine;
  nodes: SimNode[];
  edges: SimEdge[];
  pendingTasks: PendingTransferTask[];
  parameters: any[];
  stepPatches: Array<{ nodeId: string; data: Record<string, unknown> }>;
}): {
  trees: TransferTreeNode[];
  events: TreeCommitEvent[];
  pendingTasks: PendingTransferTask[];
  missedEdges: string[];
} {
  const { engine, nodes, edges, pendingTasks, parameters, stepPatches } = params;
  stepPatches.length = 0;
  engine.prepareNextMicroStep();

  const plan = engine.step({
    nodes,
    edges,
    mode: 'micro',
    limit: 1,
    pendingTasks,
    parameters,
  });

  const mergedTrees = mergeConsumerTreesFast(plan.trees, engine);
  let allTrees: TransferTreeNode[] = [];
  const allMissedEdges: string[] = plan.missedEdges ? [...plan.missedEdges] : [];

  if (plan.processedTrees > 0) {
    engine.executeTrees(mergedTrees);

    const newRootTasks = engine.peekRootTasks();
    const existingTaskIds = new Set(
      plan.pendingTasks?.map((t) => `${t.sourceId}->${t.targetId}`) ?? []
    );
    if (!plan.pendingTasks) plan.pendingTasks = [];

    for (let i = 0; i < newRootTasks.length; i++) {
      const task = newRootTasks[i];
      if (!existingTaskIds.has(`${task.sourceId}->${task.targetId}`)) {
        plan.pendingTasks.push(task);
      }
    }

    const abortedEdges: string[] = [];
    allTrees = removeAbortedTreesFast(mergedTrees, abortedEdges);
    if (abortedEdges.length > 0) {
      allMissedEdges.push(...abortedEdges);
    }
  }

  let currentPending = plan.pendingTasks ?? [];
  if (currentPending.length === 0 && plan.processedTrees === 0) {
    currentPending = engine.peekRootTasks();
  }

  const events = engine.consumeEvents();

  return {
    trees: allTrees,
    events,
    pendingTasks: currentPending,
    missedEdges: allMissedEdges,
  };
}

function evaluateFastBoundary(params: {
  config: TickBoundaryConfig;
  resolvedMarkerId?: string;
  resolvedTickPoolId?: string;
  prevTickVal: number;
  nextTickVal: number;
  trees: TransferTreeNode[];
  events: TreeCommitEvent[];
  stepPatches: Array<{ nodeId: string; data: Record<string, unknown> }>;
  pendingTasks: PendingTransferTask[];
  componentNodeIds?: Set<string>;
  componentEntered: boolean;
}): { reached: boolean; reason?: TickBoundaryReason; componentEntered: boolean } {
  const {
    config,
    resolvedMarkerId,
    resolvedTickPoolId,
    prevTickVal,
    nextTickVal,
    trees,
    events,
    stepPatches,
    pendingTasks,
    componentNodeIds,
    componentEntered,
  } = params;

  if (events.some((e) => e.type === 'GAME_END')) {
    return { reached: true, reason: 'game_end', componentEntered };
  }

  let nextEntered = componentEntered;

  if (config.mode === 'component_exit' && componentNodeIds && componentNodeIds.size > 0) {
    const activity = inspectComponentActivity(trees, componentNodeIds);
    const patchesTouch = stepPatches.some((p) => componentNodeIds.has(p.nodeId));
    nextEntered = Boolean(componentEntered || activity.touched || patchesTouch);
    const pendingInComponent = pendingTasks.some((t) => componentNodeIds.has(t.sourceId));

    if (nextEntered && (activity.exited || !pendingInComponent)) {
      return { reached: true, reason: 'component_exit', componentEntered: true };
    }
  }

  if (config.mode === 'node_complete' && resolvedMarkerId) {
    const touchedInTrees = treeMentionsNode(trees, resolvedMarkerId);
    const touchedInPatches = stepPatches.some((p) => p.nodeId === resolvedMarkerId);
    const hasPendingFromMarker = pendingTasks.some((t) => t.sourceId === resolvedMarkerId);
    if ((touchedInTrees || touchedInPatches) && !hasPendingFromMarker) {
      return { reached: true, reason: 'node_complete', componentEntered: nextEntered };
    }
  }

  if (config.mode === 'pool_increment' && resolvedTickPoolId) {
    if (nextTickVal > prevTickVal) {
      return { reached: true, reason: 'pool_increment', componentEntered: nextEntered };
    }
  }

  const hasExplicitBoundaryTarget =
    (config.mode === 'node_complete' && Boolean(config.markerNodeId || config.markerNodeName)) ||
    (config.mode === 'pool_increment' && Boolean(resolvedTickPoolId || config.tickPoolId)) ||
    (config.mode === 'component_exit' && Boolean(componentNodeIds && componentNodeIds.size > 0));

  if (!hasExplicitBoundaryTarget && pendingTasks.length === 0 && trees.length > 0) {
    return { reached: true, reason: 'wave_complete', componentEntered: nextEntered };
  }

  if (trees.length === 0 && pendingTasks.length === 0) {
    return { reached: true, reason: 'idle', componentEntered: nextEntered };
  }

  return { reached: false, componentEntered: nextEntered };
}

export function stepUntilBoundaryFast(options: FastStepUntilBoundaryOptions): LogicalTickResult {
  const effectiveBoundary = options.boundary ?? inferDefaultTickBoundary(options.nodes);
  const maxMicroSteps = Math.max(
    1,
    Math.min(effectiveBoundary.maxMicroStepsPerTick ?? 500, 5000)
  );
  const resolvedMarkerId = resolveMarkerId(options.nodes, effectiveBoundary);
  const resolvedTickPoolId = resolveTickPoolId(options.nodes, effectiveBoundary);
  const poolDescriptors = buildPoolDescriptors(options.nodes);
  const componentSet =
    options.componentNodeIds && options.componentNodeIds.length > 0
      ? new Set(options.componentNodeIds)
      : undefined;

  const { random, getState } = resolveRandomProvider(options.rng);
  const stepPatches: Array<{ nodeId: string; data: Record<string, unknown> }> = [];
  const mergedPatches = new Map<string, Record<string, unknown>>();
  const allEvents: TreeCommitEvent[] = [];

  const engine = new TreeBasedEngine(options.nodes, options.edges, {
    commitStore: (nodeId, data) => {
      stepPatches.push({ nodeId, data });
      const prev = mergedPatches.get(nodeId);
      mergedPatches.set(nodeId, prev ? { ...prev, ...data } : { ...data });
    },
    random,
    recordEvents: options.recordEvents ?? true,
  });

  let currentPendingTasks = options.pendingTasks ? [...options.pendingTasks] : [];
  const parameters = options.parameters ?? [];
  let microStepsExecuted = 0;
  let boundaryReached = false;
  let boundaryReason: TickBoundaryReason | undefined;
  let componentEntered = false;
  const shouldRecordTrace = options.recordTrace !== false;
  const macroTrace: TickTraceMicroStep[] = [];

  for (let stepIdx = 0; stepIdx < maxMicroSteps; stepIdx++) {
    const prevTickVal = getEnginePoolValue(engine, resolvedTickPoolId);
    const microRes = executeOneMicroStepOnEngine({
      engine,
      nodes: options.nodes,
      edges: options.edges,
      pendingTasks: currentPendingTasks,
      parameters,
      stepPatches,
    });
    microStepsExecuted += 1;
    currentPendingTasks = microRes.pendingTasks;
    if (microRes.events.length > 0) {
      allEvents.push(...microRes.events);
    }

    if (shouldRecordTrace) {
      const transfers = collectTransfersFromTrees(microRes.trees);
      if (transfers.length > 0 || microRes.missedEdges.length > 0 || stepPatches.length > 0) {
        const activeSet = new Set<string>();
        for (let i = 0; i < transfers.length; i++) {
          activeSet.add(transfers[i].sourceId);
          activeSet.add(transfers[i].targetId);
        }
        for (let i = 0; i < stepPatches.length; i++) {
          activeSet.add(stepPatches[i].nodeId);
        }
        macroTrace.push({
          stepIndex: stepIdx,
          transfers,
          missedEdges: microRes.missedEdges,
          activeNodeIds: Array.from(activeSet),
        });
      }
    }

    const nextTickVal = getEnginePoolValue(engine, resolvedTickPoolId);
    const evalRes = evaluateFastBoundary({
      config: effectiveBoundary,
      resolvedMarkerId,
      resolvedTickPoolId,
      prevTickVal,
      nextTickVal,
      trees: microRes.trees,
      events: microRes.events,
      stepPatches,
      pendingTasks: currentPendingTasks,
      componentNodeIds: componentSet,
      componentEntered,
    });

    componentEntered = evalRes.componentEntered;
    if (evalRes.reached) {
      boundaryReached = true;
      boundaryReason = evalRes.reason;
      break;
    }
  }

  const statePatches: Array<{ nodeId: string; data: Record<string, unknown> }> = [];
  for (const [nodeId, data] of mergedPatches.entries()) {
    statePatches.push({ nodeId, data });
  }

  const resolvedEdgeValues: Record<string, number> = {};
  if (!options.skipResolvedEdgeValues) {
    const resolvedMap = resolveAllEdgeValues(options.edges as any, options.nodes as any);
    for (const [edgeId, val] of resolvedMap.entries()) {
      resolvedEdgeValues[edgeId] = val;
    }
  }

  return {
    microStepsExecuted,
    boundaryReached,
    boundaryReason: boundaryReached ? boundaryReason : 'limit_exceeded',
    limitExceeded: !boundaryReached,
    gameEnded: boundaryReason === 'game_end',
    statePatches,
    events: allEvents,
    pendingTasks: currentPendingTasks,
    resolvedEdgeValues,
    rngState: getState ? getState() : undefined,
    poolSnapshot: collectPoolSnapshotFromEngine(engine, poolDescriptors),
    ...(shouldRecordTrace ? { macroTrace } : {}),
  };
}

export function runTicksFast(options: FastRunTicksOptions): RunTicksResult {
  const ticks = Math.max(1, options.ticks ?? 30);
  const effectiveBoundary = options.boundary ?? inferDefaultTickBoundary(options.nodes);
  const maxMicroSteps = Math.max(
    1,
    Math.min(effectiveBoundary.maxMicroStepsPerTick ?? 500, 5000)
  );
  const resolvedMarkerId = resolveMarkerId(options.nodes, effectiveBoundary);
  const resolvedTickPoolId = resolveTickPoolId(options.nodes, effectiveBoundary);
  const poolDescriptors = buildPoolDescriptors(options.nodes);

  const { random, getState } = resolveRandomProvider(options.rng);
  const stepPatches: Array<{ nodeId: string; data: Record<string, unknown> }> = [];
  const mergedPatches = options.skipStatePatches ? null : new Map<string, Record<string, unknown>>();
  const allEvents: TreeCommitEvent[] = [];

  const engine = new TreeBasedEngine(options.nodes, options.edges, {
    commitStore: (nodeId, data) => {
      stepPatches.push({ nodeId, data });
      if (mergedPatches) {
        const prev = mergedPatches.get(nodeId);
        mergedPatches.set(nodeId, prev ? { ...prev, ...data } : { ...data });
      }
    },
    random,
    recordEvents: options.recordEvents ?? true,
  });

  let currentPendingTasks = options.pendingTasks ? [...options.pendingTasks] : [];
  const parameters = options.parameters ?? [];
  let totalMicroSteps = 0;
  let ticksExecuted = 0;
  let gameEnded = false;
  let limitExceeded = false;
  const flowStatsMap = options.recordFlowStats ? new Map<string, EdgeFlowStat>() : null;

  const data: Record<string, number | string | boolean | undefined>[] = [
    { step: 0, ...collectPoolSnapshotFromEngine(engine, poolDescriptors) },
  ];

  for (let t = 1; t <= ticks; t++) {
    let boundaryReached = false;
    let boundaryReason: TickBoundaryReason | undefined;

    for (let stepIdx = 0; stepIdx < maxMicroSteps; stepIdx++) {
      const prevTickVal = getEnginePoolValue(engine, resolvedTickPoolId);
      const microRes = executeOneMicroStepOnEngine({
        engine,
        nodes: options.nodes,
        edges: options.edges,
        pendingTasks: currentPendingTasks,
        parameters,
        stepPatches,
      });
      totalMicroSteps += 1;
      currentPendingTasks = microRes.pendingTasks;
      if (flowStatsMap && microRes.trees.length > 0) {
        accumulateTreeFlowStats(microRes.trees, flowStatsMap);
      }
      if (microRes.events.length > 0 && (options.recordEvents ?? true)) {
        allEvents.push(...microRes.events);
      }

      const nextTickVal = getEnginePoolValue(engine, resolvedTickPoolId);
      const evalRes = evaluateFastBoundary({
        config: effectiveBoundary,
        resolvedMarkerId,
        resolvedTickPoolId,
        prevTickVal,
        nextTickVal,
        trees: microRes.trees,
        events: microRes.events,
        stepPatches,
        pendingTasks: currentPendingTasks,
        componentEntered: false,
      });

      if (evalRes.reached) {
        boundaryReached = true;
        boundaryReason = evalRes.reason;
        break;
      }
    }

    ticksExecuted += 1;
    data.push({ step: t, ...collectPoolSnapshotFromEngine(engine, poolDescriptors) });

    if (!boundaryReached) {
      limitExceeded = true;
      break;
    }
    if (boundaryReason === 'game_end') {
      gameEnded = true;
      break;
    }
    if (boundaryReason === 'idle') {
      break;
    }
    if (
      options.targetTickValue !== undefined &&
      resolvedTickPoolId &&
      getEnginePoolValue(engine, resolvedTickPoolId) >= options.targetTickValue
    ) {
      break;
    }
  }

  const statePatches: Array<{ nodeId: string; data: Record<string, unknown> }> = [];
  if (mergedPatches) {
    for (const [nodeId, patchData] of mergedPatches.entries()) {
      statePatches.push({ nodeId, data: patchData });
    }
  }

  const resolvedEdgeValues: Record<string, number> = {};
  if (!options.skipResolvedEdgeValues) {
    const resolvedMap = resolveAllEdgeValues(options.edges as any, options.nodes as any);
    for (const [edgeId, val] of resolvedMap.entries()) {
      resolvedEdgeValues[edgeId] = val;
    }
  }

  return {
    data,
    ticksExecuted,
    microStepsExecuted: totalMicroSteps,
    gameEnded,
    limitExceeded,
    statePatches,
    events: allEvents,
    pendingTasks: currentPendingTasks,
    resolvedEdgeValues,
    rngState: getState ? getState() : undefined,
    ...(flowStatsMap ? { edgeFlowStats: Object.fromEntries(flowStatsMap) } : {}),
  };
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * q)));
  return sorted[idx];
}

export function aggregateBatchSessions(params: {
  runs: Array<
    BatchSessionRunSummary & {
      data?: Record<string, number | string | boolean | undefined>[];
    }
  >;
  ticksPerSession: number;
  baseSeed?: number;
  durationMs: number;
}): BatchSessionsResult {
  const orderedRuns = params.runs.slice().sort((a, b) => a.runIndex - b.runIndex);
  const totalTicks = orderedRuns.reduce((sum, r) => sum + r.ticksExecuted, 0);
  const totalMicroSteps = orderedRuns.reduce((sum, r) => sum + r.microStepsExecuted, 0);
  const durationSec = Math.max(0.0001, params.durationMs / 1000);

  const poolNames = new Set<string>();
  for (let i = 0; i < orderedRuns.length; i++) {
    for (const key of Object.keys(orderedRuns[i].finalPools)) {
      poolNames.add(key);
    }
  }

  const finalPoolStats: Record<string, BatchPoolStats> = {};
  for (const poolName of poolNames) {
    const vals = orderedRuns.map((r) => r.finalPools[poolName] ?? 0).sort((a, b) => a - b);
    const sum = vals.reduce((a, b) => a + b, 0);
    finalPoolStats[poolName] = {
      mean: vals.length > 0 ? sum / vals.length : 0,
      min: vals.length > 0 ? vals[0] : 0,
      max: vals.length > 0 ? vals[vals.length - 1] : 0,
      p50: quantile(vals, 0.5),
      p95: quantile(vals, 0.95),
    };
  }

  const meanTimeline: Record<string, number>[] = [];
  const runsWithData = orderedRuns.filter((r) => Array.isArray(r.data) && r.data.length > 0);
  if (runsWithData.length > 0) {
    const maxLen = runsWithData.reduce((m, r) => Math.max(m, r.data!.length), 0);
    for (let stepIdx = 0; stepIdx < maxLen; stepIdx++) {
      const row: Record<string, number> = { step: stepIdx };
      for (const poolName of poolNames) {
        let sum = 0;
        let count = 0;
        for (let i = 0; i < runsWithData.length; i++) {
          const entry = runsWithData[i].data![stepIdx];
          if (entry && typeof entry[poolName] === 'number') {
            sum += entry[poolName] as number;
            count += 1;
          }
        }
        row[poolName] = count > 0 ? sum / count : 0;
      }
      meanTimeline.push(row);
    }
  }

  const cleanRuns: BatchSessionRunSummary[] = orderedRuns.map(({ data: _omit, ...rest }) => rest);

  return {
    sessionsRequested: orderedRuns.length,
    sessionsCompleted: orderedRuns.length,
    ticksPerSession: params.ticksPerSession,
    baseSeed: params.baseSeed,
    durationMs: params.durationMs,
    totalTicks,
    totalMicroSteps,
    ticksPerSecond: Math.round((totalTicks / durationSec) * 100) / 100,
    finalPoolStats,
    meanTimeline,
    runs: cleanRuns,
  };
}
