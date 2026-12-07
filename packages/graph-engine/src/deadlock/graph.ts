import type { Node, Edge } from "@xyflow/react";
import { findSCCs } from "./tarjan";

/**
 * Builds a dependency graph from ReactFlow nodes and edges,
 * then runs Tarjan's SCC algorithm to detect deadlock cycles.
 */
export function detectDeadlocks(
  nodes: Node[],
  edges: Edge[]
): {
  cycles: string[][];
  deadlockedNodeIds: Set<string>;
  deadlockedEdgeIds: Set<string>;
} {
  const adjSets = new Map<string, Set<string>>();

  // Initialize adjacency list for all active nodes
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!node.data?.hidden) {
      adjSets.set(node.id, new Set<string>());
    }
  }

  // Helper to safely add edge in adjacency list
  const addDependency = (from: string, to: string) => {
    const fromSet = adjSets.get(from);
    if (fromSet && adjSets.has(to)) {
      fromSet.add(to);
    }
  };

  // 1. Add connections from visual edges
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    if (edge.source && edge.target) {
      addDependency(edge.source, edge.target);
    }
  }

  // 2. Add connections from Reference nodes to their targets
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.type === "referenceNode" || node.data?.struct === "reference") {
      const targetNodeId = node.data?.targetNodeId as string | undefined;
      if (targetNodeId) {
        addDependency(node.id, targetNodeId);
      }
    }
  }

  const adj: Record<string, string[]> = {};
  for (const [id, targets] of adjSets.entries()) {
    adj[id] = Array.from(targets);
  }

  // 3. Find strongly connected components (cycles)
  const cycles = findSCCs(adj);

  // 4. Extract all node and edge IDs involved in cycles
  const deadlockedNodeIds = new Set<string>();
  const deadlockedEdgeIds = new Set<string>();
  const nodeToCycleIdx = new Map<string, number>();

  for (let cIdx = 0; cIdx < cycles.length; cIdx++) {
    const cycle = cycles[cIdx];
    for (let i = 0; i < cycle.length; i++) {
      const nodeId = cycle[i];
      deadlockedNodeIds.add(nodeId);
      nodeToCycleIdx.set(nodeId, cIdx);
    }
  }

  // An edge is deadlocked if both its source and target are in the same cycle
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    if (edge.source && edge.target) {
      const srcCycle = nodeToCycleIdx.get(edge.source);
      if (srcCycle !== undefined && srcCycle === nodeToCycleIdx.get(edge.target)) {
        deadlockedEdgeIds.add(edge.id);
      }
    }
  }

  return {
    cycles,
    deadlockedNodeIds,
    deadlockedEdgeIds,
  };
}
