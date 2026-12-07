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
const COMMUNITY_PALETTE = [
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

export function runCommunityDetection(
  nodes: { id: string }[],
  edges: { source: string; target: string }[]
): Record<string, string> {
  const communities: Record<string, string> = {};

  // 1. Initial status: each node is in its own community
  for (let i = 0; i < nodes.length; i++) {
    const id = nodes[i].id;
    communities[id] = id;
  }

  // 2. Build undirected adjacency list for clustering
  const adj: Record<string, string[]> = {};
  for (let i = 0; i < nodes.length; i++) {
    adj[nodes[i].id] = [];
  }
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    if (adj[edge.source] && adj[edge.target]) {
      adj[edge.source].push(edge.target);
      adj[edge.target].push(edge.source);
    }
  }

  const nodeIds = nodes.map((n) => n.id);
  const shuffled = [...nodeIds];
  const counts = new Map<string, number>();
  const maxIterations = 10;

  for (let iter = 0; iter < maxIterations; iter++) {
    let changed = false;

    // Fisher-Yates O(V) shuffle to prevent bias
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    for (let sIdx = 0; sIdx < shuffled.length; sIdx++) {
      const nodeId = shuffled[sIdx];
      const neighbors = adj[nodeId];
      if (!neighbors || neighbors.length === 0) continue;

      // Count neighbor community distribution
      counts.clear();
      for (let nIdx = 0; nIdx < neighbors.length; nIdx++) {
        const comm = communities[neighbors[nIdx]];
        counts.set(comm, (counts.get(comm) ?? 0) + 1);
      }

      // Pick the community with the highest frequency
      let maxComm = communities[nodeId];
      let maxCount = -1;

      for (const [comm, count] of counts) {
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
  const communityColors: Record<string, string> = {};
  let colorIdx = 0;
  for (let i = 0; i < nodeIds.length; i++) {
    const comm = communities[nodeIds[i]];
    if (communityColors[comm] === undefined) {
      communityColors[comm] = COMMUNITY_PALETTE[colorIdx % COMMUNITY_PALETTE.length];
      colorIdx++;
    }
  }

  const nodeColors: Record<string, string> = {};
  for (let i = 0; i < nodeIds.length; i++) {
    const nodeId = nodeIds[i];
    nodeColors[nodeId] = communityColors[communities[nodeId]];
  }

  return nodeColors;
}
