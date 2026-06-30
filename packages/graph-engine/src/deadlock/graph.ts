import { Node, Edge } from "@xyflow/react";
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
  const adj: Record<string, string[]> = {};

  // Initialize adjacency list for all active nodes
  for (const node of nodes) {
    if (!node.data?.hidden) {
      adj[node.id] = [];
    }
  }

  // Helper to safely add edge in adjacency list
  const addDependency = (from: string, to: string) => {
    if (adj[from] && adj[to]) {
      if (!adj[from].includes(to)) {
        adj[from].push(to);
      }
    }
  };

  // 1. Add connections from visual edges
  for (const edge of edges) {
    if (edge.source && edge.target) {
      addDependency(edge.source, edge.target);
    }
  }

  // 2. Add connections from Reference nodes to their targets
  for (const node of nodes) {
    if (node.type === "referenceNode" || node.data?.struct === "reference") {
      const targetNodeId = node.data?.targetNodeId as string | undefined;
      if (targetNodeId) {
        addDependency(node.id, targetNodeId);
      }
    }
  }

  // 3. Find strongly connected components (cycles)
  const cycles = findSCCs(adj);

  // 4. Extract all node and edge IDs involved in cycles
  const deadlockedNodeIds = new Set<string>();
  const deadlockedEdgeIds = new Set<string>();

  for (const cycle of cycles) {
    for (const nodeId of cycle) {
      deadlockedNodeIds.add(nodeId);
    }
  }

  // An edge is deadlocked if both its source and target are in the same cycle
  for (const edge of edges) {
    if (edge.source && edge.target) {
      // Find if they belong to the same cycle
      const matchingCycle = cycles.find(
        (cycle) => cycle.includes(edge.source) && cycle.includes(edge.target)
      );
      if (matchingCycle) {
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
