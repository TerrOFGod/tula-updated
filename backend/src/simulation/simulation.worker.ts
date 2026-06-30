import { detectDeadlocks as runDeadlockDetection } from '../core/deadlock/graph';
import { runCommunityDetection } from '../core/clustering/louvain';
import { parseScenario } from '../core/scenario/parser';
import { analyzeReachability } from '../core/scenario/reachability';

// These functions will be executed in a separate Worker Thread by Piscina.

export function detectDeadlocks({ nodes, edges }: { nodes: any[]; edges: any[] }) {
  const result = runDeadlockDetection(nodes, edges);
  return {
    cycles: result.cycles,
    deadlockedNodeIds: Array.from(result.deadlockedNodeIds),
    deadlockedEdgeIds: Array.from(result.deadlockedEdgeIds),
  };
}

export function computeModularity({ nodes, edges }: { nodes: any[]; edges: any[] }) {
  const clusters = runCommunityDetection(nodes, edges);
  return { clusters };
}

export function analyzeScenario({ nodes, edges, scenarioScript }: { nodes: any[]; edges: any[]; scenarioScript: string }) {
  const graph = parseScenario(scenarioScript);
  return analyzeReachability(graph);
}
