/**
 * Tarjan's algorithm to find Strongly Connected Components (SCC) in a directed graph.
 * Used for detecting structural deadlocks and loops in game mechanics.
 */
export function findSCCs(adj: Record<string, string[]>): string[][] {
  const indexes: Record<string, number> = {};
  const lowlinks: Record<string, number> = {};
  const onStack: Record<string, boolean> = {};
  const stack: string[] = [];
  let index = 0;
  const sccs: string[][] = [];

  function strongConnect(v: string) {
    indexes[v] = index;
    lowlinks[v] = index;
    index++;
    stack.push(v);
    onStack[v] = true;

    const neighbors = adj[v] || [];
    for (const w of neighbors) {
      if (indexes[w] === undefined) {
        strongConnect(w);
        lowlinks[v] = Math.min(lowlinks[v], lowlinks[w]);
      } else if (onStack[w]) {
        lowlinks[v] = Math.min(lowlinks[v], indexes[w]);
      }
    }

    if (lowlinks[v] === indexes[v]) {
      const scc: string[] = [];
      let w: string;
      do {
        w = stack.pop()!;
        onStack[w] = false;
        scc.push(w);
      } while (w !== v);
      
      // We are interested in actual cycles, so only return components
      // of size > 1 OR components of size 1 that have a self-loop.
      if (scc.length > 1 || (scc.length === 1 && neighbors.includes(scc[0]))) {
        sccs.push(scc);
      }
    }
  }

  // Iterate over all nodes in the adjacency list to handle disconnected subgraphs
  for (const v of Object.keys(adj)) {
    if (indexes[v] === undefined) {
      strongConnect(v);
    }
  }

  return sccs;
}
