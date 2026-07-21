import { detectDeadlocks as runDeadlockDetection } from '@tula/graph-engine';
import { runCommunityDetection } from '@tula/graph-engine';
import { parseScenario } from '@tula/graph-engine';
import { analyzeReachability } from '@tula/graph-engine';
import { Node, Edge } from '@xyflow/react';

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

export function analyzeScenario({ nodes, edges, scenarioScript }: { nodes: Node[]; edges: Edge[]; scenarioScript: string }) {
  const graph = parseScenario(scenarioScript);
  return analyzeReachability(graph);
}

export function generateSimTraceAnalytics({ nodes, edges, K, N, parameters }: { nodes: any[]; edges: any[]; K: number; N: number; parameters?: any[] }) {
  const { SimTraceAnalyzer } = require('@tula/simulation-engine');
  const analyzer = new SimTraceAnalyzer(nodes, edges, parameters || []);
  return analyzer.generateAnalytics(K, N);
}
