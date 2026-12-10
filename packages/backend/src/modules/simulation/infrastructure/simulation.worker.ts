import { detectDeadlocks as runDeadlockDetection } from '@tula/graph-engine';
import { runCommunityDetection } from '@tula/graph-engine';
import { parseScenario } from '@tula/graph-engine';
import { analyzeReachability } from '@tula/graph-engine';
import { runTicksFast, SimEdge, SimNode, SimTraceAnalyzer } from '@tula/simulation-engine';
import { TickBoundaryConfig } from '@tula/shared-types';
import type { Node, Edge } from '@xyflow/react';

// These functions will be executed in a separate Worker Thread by Piscina.

export function detectDeadlocks({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  const result = runDeadlockDetection(nodes, edges);
  return {
    cycles: result.cycles,
    deadlockedNodeIds: Array.from(result.deadlockedNodeIds),
    deadlockedEdgeIds: Array.from(result.deadlockedEdgeIds),
  };
}

export function computeModularity({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  const clusters = runCommunityDetection(nodes, edges);
  return { clusters };
}

export function analyzeScenario({ scenarioScript }: { scenarioScript: string }) {
  const graph = parseScenario(scenarioScript);
  return analyzeReachability(graph);
}

export function generateSimTraceAnalytics({
  nodes,
  edges,
  K,
  N,
  parameters,
}: {
  nodes: any[];
  edges: any[];
  K: number;
  N: number;
  parameters?: any[];
}) {
  const analyzer = new SimTraceAnalyzer(nodes, edges, parameters || []);
  return analyzer.generateAnalytics(K, N);
}

export function runSessionBatchChunk(payload: {
  nodes: SimNode[];
  edges: SimEdge[];
  ticks: number;
  parameters?: any[];
  boundary?: TickBoundaryConfig;
  useSeed: boolean;
  items: Array<{ runIndex: number; seed: number }>;
  includeTimeline?: boolean;
}) {
  const results = [];
  for (let i = 0; i < payload.items.length; i++) {
    const item = payload.items[i];
    const runRes = runTicksFast({
      nodes: payload.nodes,
      edges: payload.edges,
      ticks: payload.ticks,
      parameters: payload.parameters,
      boundary: payload.boundary,
      rng: {
        useSeed: payload.useSeed,
        seed: item.seed,
      },
      recordEvents: false,
      skipResolvedEdgeValues: true,
      skipStatePatches: true,
    });

    const lastRow = runRes.data[runRes.data.length - 1] ?? {};
    const finalPools: Record<string, number> = {};
    for (const [k, v] of Object.entries(lastRow)) {
      if (k !== 'step' && typeof v === 'number') {
        finalPools[k] = v;
      }
    }

    results.push({
      runIndex: item.runIndex,
      seed: item.seed,
      ticksExecuted: runRes.ticksExecuted,
      microStepsExecuted: runRes.microStepsExecuted,
      gameEnded: runRes.gameEnded,
      limitExceeded: runRes.limitExceeded,
      finalPools,
      rngState: runRes.rngState,
      ...(payload.includeTimeline ? { data: runRes.data } : {}),
    });
  }
  return results;
}
