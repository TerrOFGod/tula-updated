import { TickTraceMicroStep } from '@tula/shared-types';

export interface MacroWaveEdgePulse {
  edgeId: string;
  sourceId: string;
  targetId: string;
  sourceGroupId: string;
  targetGroupId: string;
  amount: number;
  isTrigger: boolean;
  missed?: boolean;
}

export interface MacroWavePhase {
  phaseIndex: number;
  activeGroupIds: string[];
  pulses: MacroWaveEdgePulse[];
}

export interface BuildMacroWaveOptions {
  nodeToGroupId?: Record<string, string>;
  edgesById?: Record<string, { source: string; target: string; isTrigger?: boolean }>;
  maxPhases?: number;
}

function sameStringSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  for (let i = 0; i < b.length; i++) {
    if (!setA.has(b[i])) return false;
  }
  return true;
}

function mergePulses(target: MacroWaveEdgePulse[], incoming: MacroWaveEdgePulse[]): MacroWaveEdgePulse[] {
  const byKey = new Map<string, MacroWaveEdgePulse>();
  const put = (p: MacroWaveEdgePulse) => {
    const key = `${p.edgeId}::${p.missed ? 'miss' : 'hit'}`;
    const prev = byKey.get(key);
    if (prev) {
      prev.amount = Math.round((prev.amount + p.amount) * 10000) / 10000;
    } else {
      byKey.set(key, { ...p });
    }
  };
  target.forEach(put);
  incoming.forEach(put);
  return Array.from(byKey.values());
}

/**
 * Collapses fine-grained engine micro-steps into causal macro-wave phases suitable for
 * animating hierarchical group views (`Overview`) without losing execution ordering.
 */
export function buildMacroWavePhases(
  trace: TickTraceMicroStep[] = [],
  options: BuildMacroWaveOptions = {}
): MacroWavePhase[] {
  if (!Array.isArray(trace) || trace.length === 0) return [];

  const nodeToGroup = options.nodeToGroupId ?? {};
  const hasGrouping = Object.keys(nodeToGroup).length > 0;
  const edgesById = options.edgesById ?? {};
  const maxPhases = Math.max(1, options.maxPhases ?? 8);

  const mapContainer = (nodeId: string) => nodeToGroup[nodeId] ?? nodeId;
  const rawPhases: Array<{ activeGroupIds: string[]; pulses: MacroWaveEdgePulse[] }> = [];

  for (let s = 0; s < trace.length; s++) {
    const step = trace[s];
    const activeSet = new Set<string>();
    const pulseMap = new Map<string, MacroWaveEdgePulse>();

    for (let i = 0; i < step.activeNodeIds.length; i++) {
      const gid = nodeToGroup[step.activeNodeIds[i]];
      if (gid) activeSet.add(gid);
      else if (!hasGrouping) activeSet.add(step.activeNodeIds[i]);
    }

    for (let i = 0; i < step.transfers.length; i++) {
      const tr = step.transfers[i];
      const srcGroup = mapContainer(tr.sourceId);
      const tgtGroup = mapContainer(tr.targetId);
      if (hasGrouping && srcGroup === tgtGroup) continue;

      const key = `${tr.edgeId}::hit`;
      const prev = pulseMap.get(key);
      if (prev) {
        prev.amount = Math.round((prev.amount + tr.amount) * 10000) / 10000;
      } else {
        pulseMap.set(key, {
          edgeId: tr.edgeId,
          sourceId: tr.sourceId,
          targetId: tr.targetId,
          sourceGroupId: srcGroup,
          targetGroupId: tgtGroup,
          amount: tr.amount,
          isTrigger: tr.isTrigger,
        });
      }
      if (hasGrouping) {
        if (nodeToGroup[tr.sourceId]) activeSet.add(srcGroup);
        if (nodeToGroup[tr.targetId]) activeSet.add(tgtGroup);
      }
    }

    for (let i = 0; i < step.missedEdges.length; i++) {
      const edgeId = step.missedEdges[i];
      const meta = edgesById[edgeId];
      if (!meta) continue;
      const srcGroup = mapContainer(meta.source);
      const tgtGroup = mapContainer(meta.target);
      if (hasGrouping && srcGroup === tgtGroup) continue;

      const key = `${edgeId}::miss`;
      if (!pulseMap.has(key)) {
        pulseMap.set(key, {
          edgeId,
          sourceId: meta.source,
          targetId: meta.target,
          sourceGroupId: srcGroup,
          targetGroupId: tgtGroup,
          amount: 0,
          isTrigger: Boolean(meta.isTrigger),
          missed: true,
        });
      }
      if (hasGrouping) {
        if (nodeToGroup[meta.source]) activeSet.add(srcGroup);
        if (nodeToGroup[meta.target]) activeSet.add(tgtGroup);
      }
    }

    const activeGroupIds = Array.from(activeSet);
    const pulses = Array.from(pulseMap.values());
    if (activeGroupIds.length === 0 && pulses.length === 0) continue;

    // Collapse consecutive purely intra-group micro-steps that touch the exact same groups
    const prevPhase = rawPhases[rawPhases.length - 1];
    if (
      prevPhase &&
      prevPhase.pulses.length === 0 &&
      pulses.length === 0 &&
      sameStringSet(prevPhase.activeGroupIds, activeGroupIds)
    ) {
      continue;
    }

    rawPhases.push({ activeGroupIds, pulses });
  }

  if (rawPhases.length <= maxPhases) {
    return rawPhases.map((p, idx) => ({ phaseIndex: idx, ...p }));
  }

  // Merge adjacent phases evenly to stay within maxPhases
  const bucketed: MacroWavePhase[] = [];
  for (let b = 0; b < maxPhases; b++) {
    const start = Math.floor((b * rawPhases.length) / maxPhases);
    const end = Math.floor(((b + 1) * rawPhases.length) / maxPhases);
    const groupSet = new Set<string>();
    let pulses: MacroWaveEdgePulse[] = [];
    for (let i = start; i < end; i++) {
      rawPhases[i].activeGroupIds.forEach((g) => groupSet.add(g));
      pulses = mergePulses(pulses, rawPhases[i].pulses);
    }
    bucketed.push({
      phaseIndex: b,
      activeGroupIds: Array.from(groupSet),
      pulses,
    });
  }
  return bucketed;
}
