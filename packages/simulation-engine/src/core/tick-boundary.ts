import {
  SimNode,
  StepResult,
  TickBoundaryConfig,
  TickBoundaryReason,
  TransferTreeNode,
} from '@tula/shared-types';
import { getNodeType } from '../utils';

function getPoolKey(node: SimNode): string {
  const rawName = node.data?.name;
  if (typeof rawName === 'string' && rawName.trim().length > 0) {
    return rawName.trim();
  }
  return node.id;
}

function getNodeName(node: SimNode): string {
  const rawName = node.data?.name;
  if (typeof rawName === 'string' && rawName.trim().length > 0) {
    return rawName.trim();
  }
  const rawLabel = node.data?.label;
  if (typeof rawLabel === 'string' && rawLabel.trim().length > 0) {
    return rawLabel.trim();
  }
  return node.id;
}

function isPoolLike(node: SimNode): boolean {
  return getNodeType(node) === 'pool';
}

export function inferDefaultTickBoundary(nodes: SimNode[]): TickBoundaryConfig {
  const tickNode = nodes.find(
    (n) =>
      isPoolLike(n) &&
      (/^(TICK|clock)$/i.test(n.id) || /^(TICK|clock)$/i.test(String(n.data?.name ?? '')))
  );

  const finishNode = nodes.find(
    (n) => /^FINISH$/i.test(n.id) || /^FINISH$/i.test(String(n.data?.name ?? ''))
  );

  if (tickNode) {
    return {
      mode: 'pool_increment',
      tickPoolId: tickNode.id,
      markerNodeId: finishNode?.id,
      markerNodeName: finishNode ? getNodeName(finishNode) : undefined,
      maxMicroStepsPerTick: 500,
    };
  }

  if (finishNode) {
    return {
      mode: 'node_complete',
      markerNodeId: finishNode.id,
      markerNodeName: getNodeName(finishNode),
      maxMicroStepsPerTick: 500,
    };
  }

  return {
    mode: 'node_complete',
    maxMicroStepsPerTick: 500,
  };
}

export function resolveTickPoolId(
  nodes: SimNode[],
  config: TickBoundaryConfig
): string | undefined {
  if (!config.tickPoolId) return undefined;
  const exact = nodes.find((n) => isPoolLike(n) && n.id === config.tickPoolId);
  if (exact) return exact.id;
  const target = config.tickPoolId.trim().toLowerCase();
  const byName = nodes.find(
    (n) =>
      isPoolLike(n) &&
      (n.id.toLowerCase() === target || String(n.data?.name ?? '').trim().toLowerCase() === target)
  );
  return byName?.id;
}

export function applyStatePatchesToSimNodes(
  nodes: SimNode[],
  patches: Array<{ nodeId: string; data: Record<string, unknown> }> = []
): SimNode[] {
  if (patches.length === 0) return nodes;

  const mergedByNodeId = new Map<string, Record<string, unknown>>();
  for (let i = 0; i < patches.length; i++) {
    const p = patches[i];
    const prev = mergedByNodeId.get(p.nodeId);
    mergedByNodeId.set(p.nodeId, prev ? { ...prev, ...p.data } : { ...p.data });
  }

  return nodes.map((node) => {
    const patch = mergedByNodeId.get(node.id);
    if (!patch) return node;
    return {
      ...node,
      data: {
        ...node.data,
        ...patch,
      },
    };
  });
}

export function collectPoolSnapshot(nodes: SimNode[]): Record<string, number> {
  const snapshot: Record<string, number> = {};
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!isPoolLike(node)) continue;
    const name = getPoolKey(node);
    const val =
      typeof node.data?.value === 'number'
        ? node.data.value
        : typeof node.data?.initialValue === 'number'
          ? node.data.initialValue
          : 0;
    snapshot[name] = val;
  }
  return snapshot;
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

function getNumericPoolValue(nodes: SimNode[], poolId: string): number {
  const n = nodes.find((item) => item.id === poolId);
  if (!n) return 0;
  return Number(n.data?.value ?? n.data?.initialValue ?? 0);
}

export interface EvaluateTickBoundaryParams {
  config: TickBoundaryConfig;
  prevNodes: SimNode[];
  nextNodes: SimNode[];
  stepResult: StepResult;
  microStepsSoFar: number;
  componentNodeIds?: Set<string>;
  componentEntered?: boolean;
}

export interface EvaluateTickBoundaryOutput {
  reached: boolean;
  reason?: TickBoundaryReason;
  componentEntered: boolean;
}

export function evaluateTickBoundary(
  params: EvaluateTickBoundaryParams
): EvaluateTickBoundaryOutput {
  const {
    config,
    prevNodes,
    nextNodes,
    stepResult,
    componentNodeIds,
    componentEntered = false,
  } = params;

  const patches = stepResult.statePatches ?? [];
  const pending = stepResult.pendingTasks ?? [];

  if (stepResult.events?.some((e) => e.type === 'GAME_END')) {
    return { reached: true, reason: 'game_end', componentEntered };
  }

  let nextEntered = componentEntered;

  if (config.mode === 'component_exit' && componentNodeIds && componentNodeIds.size > 0) {
    const activity = inspectComponentActivity(stepResult.trees, componentNodeIds);
    const patchesTouch = patches.some((p) => componentNodeIds.has(p.nodeId));
    nextEntered = Boolean(componentEntered || activity.touched || patchesTouch);
    const pendingInComponent = pending.some((t) => componentNodeIds.has(t.sourceId));

    if (nextEntered && (activity.exited || !pendingInComponent)) {
      return { reached: true, reason: 'component_exit', componentEntered: true };
    }
  }

  if (config.mode === 'node_complete' && (config.markerNodeId || config.markerNodeName)) {
    let resolvedMarkerId = config.markerNodeId;
    if (!resolvedMarkerId || !nextNodes.some((n) => n.id === resolvedMarkerId)) {
      const targetName = (config.markerNodeName ?? '').toLowerCase();
      const matched = nextNodes.find(
        (n) =>
          n.id.toLowerCase() === targetName ||
          String(n.data?.name ?? '').toLowerCase() === targetName
      );
      resolvedMarkerId = matched?.id;
    }

    if (resolvedMarkerId) {
      const touchedInTrees = treeMentionsNode(stepResult.trees, resolvedMarkerId);
      const touchedInPatches = patches.some((p) => p.nodeId === resolvedMarkerId);
      const hasPendingFromMarker = pending.some((t) => t.sourceId === resolvedMarkerId);
      if ((touchedInTrees || touchedInPatches) && !hasPendingFromMarker) {
        return { reached: true, reason: 'node_complete', componentEntered: nextEntered };
      }
    }
  }

  const resolvedTickPoolId =
    config.mode === 'pool_increment' ? resolveTickPoolId(nextNodes, config) : undefined;

  if (config.mode === 'pool_increment' && resolvedTickPoolId) {
    const prevVal = getNumericPoolValue(prevNodes, resolvedTickPoolId);
    const nextVal = getNumericPoolValue(nextNodes, resolvedTickPoolId);
    if (nextVal > prevVal) {
      return { reached: true, reason: 'pool_increment', componentEntered: nextEntered };
    }
  }

  const hasExplicitBoundaryTarget =
    (config.mode === 'node_complete' && Boolean(config.markerNodeId || config.markerNodeName)) ||
    (config.mode === 'pool_increment' && Boolean(resolvedTickPoolId || config.tickPoolId)) ||
    (config.mode === 'component_exit' && Boolean(componentNodeIds && componentNodeIds.size > 0));

  if (!hasExplicitBoundaryTarget && pending.length === 0 && stepResult.processedTrees > 0) {
    return { reached: true, reason: 'wave_complete', componentEntered: nextEntered };
  }

  if (stepResult.processedTrees === 0 && pending.length === 0) {
    return { reached: true, reason: 'idle', componentEntered: nextEntered };
  }

  return { reached: false, componentEntered: nextEntered };
}
