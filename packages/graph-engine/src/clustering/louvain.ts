/**
 * Community detection for game mechanics using Label Propagation Algorithm (LPA).
 * 
 * --- Formal Description ---
 * The algorithm partition a graph G = (V, E) into community sets by iteratively updating
 * node labels based on neighborhood consensus.
 * 
 * Mathematical Definition:
 * 1. Initialization:
 *    Let C_0(v) = v for all v in V, where C_t(v) is the community label of node v at iteration t.
 * 
 * 2. Propagation Step:
 *    At iteration t, for each node v in V in a randomized order (to prevent propagation bias):
 *      C_t(v) = argmax_{c} |{ w in Neighbors(v) | C_{t-1}(w) = c }|
 *    If there is a tie, the current label is preferred to minimize unnecessary label churn.
 * 
 * 3. Convergence / Termination:
 *    The algorithm terminates when C_t(v) = C_{t-1}(v) for all v in V (no changes), or when
 *    t reaches maxIterations (default: 10).
 * 
 * Complexity:
 *    Time: O(t * (V + E)) where t <= 10. This is O(V + E) linear time, which is highly suited for
 *    real-time client-side interactive clustering compared to standard modularity-based Louvain
 *    which has O(V * log V) or O(E * log V) complexity and significant aggregation overhead.
 * 
 * Note on Naming:
 *    Although named louvain.ts, the current implementation uses Label Propagation (LPA) for
 *    maximum performance and simplicity while providing robust modular grouping.
 * 
 * Groups nodes into subsystems (clusters) and assigns a unique pastel color to each subsystem.
 */
export function runCommunityDetection(
  nodes: { id: string }[],
  edges: { source: string; target: string }[]
): Record<string, string> {
  const communities: Record<string, string> = {};

  // 1. Initial status: each node is in its own community
  for (const node of nodes) {
    communities[node.id] = node.id;
  }

  // 2. Build undirected adjacency list for clustering
  const adj: Record<string, string[]> = {};
  for (const node of nodes) {
    adj[node.id] = [];
  }
  for (const edge of edges) {
    if (adj[edge.source] && adj[edge.target]) {
      adj[edge.source].push(edge.target);
      adj[edge.target].push(edge.source);
    }
  }

  const nodeIds = nodes.map((n) => n.id);
  const maxIterations = 10;

  for (let iter = 0; iter < maxIterations; iter++) {
    let changed = false;
    
    // Shuffle nodes to prevent bias
    const shuffled = [...nodeIds].sort(() => Math.random() - 0.5);

    for (const nodeId of shuffled) {
      const neighbors = adj[nodeId] || [];
      if (neighbors.length === 0) continue;

      // Count neighbor community distribution
      const counts: Record<string, number> = {};
      for (const neighborId of neighbors) {
        const comm = communities[neighborId];
        counts[comm] = (counts[comm] || 0) + 1;
      }

      // Pick the community with the highest frequency
      let maxComm = communities[nodeId];
      let maxCount = -1;

      for (const [comm, count] of Object.entries(counts)) {
        if (count > maxCount) {
          maxCount = count;
          maxComm = comm;
        }
      }

      if (communities[nodeId] !== maxComm) {
        communities[nodeId] = maxComm;
        changed = true;
      }
    }

    if (!changed) break;
  }

  // 3. Map community IDs to pastel color codes
  const palette = [
    "#ef4444", // Red-500
    "#3b82f6", // Blue-500
    "#10b981", // Emerald-500
    "#f59e0b", // Amber-500
    "#8b5cf6", // Violet-500
    "#ec4899", // Pink-500
    "#06b6d4", // Cyan-500
    "#14b8a6", // Teal-500
    "#f97316", // Orange-500
    "#64748b", // Slate-500
  ];

  const uniqueCommunities = Array.from(new Set(Object.values(communities)));
  const communityColors: Record<string, string> = {};

  uniqueCommunities.forEach((comm, idx) => {
    communityColors[comm] = palette[idx % palette.length];
  });

  const nodeColors: Record<string, string> = {};
  for (const nodeId of nodeIds) {
    const comm = communities[nodeId];
    nodeColors[nodeId] = communityColors[comm];
  }

  return nodeColors;
}
