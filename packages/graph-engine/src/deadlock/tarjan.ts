/**
 * Tarjan's algorithm to find Strongly Connected Components (SCC) in a directed graph.
 * Used for detecting structural deadlocks and loops in game mechanics.
 */
export function findSCCs(adj: Record<string, string[]>): string[][] {
  const indexes = new Map<string, number>();
  const lowlinks = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  let index = 0;
  const sccs: string[][] = [];

  function strongConnect(v: string) {
    const vIdx = index++;
    indexes.set(v, vIdx);
    lowlinks.set(v, vIdx);
    stack.push(v);
    onStack.add(v);

    const neighbors = adj[v] || [];
    for (let i = 0; i < neighbors.length; i++) {
      const w = neighbors[i];
      const wIdx = indexes.get(w);
      if (wIdx === undefined) {
        strongConnect(w);
        const vLow = lowlinks.get(v)!;
        const wLow = lowlinks.get(w)!;
        if (wLow < vLow) lowlinks.set(v, wLow);
      } else if (onStack.has(w)) {
        const vLow = lowlinks.get(v)!;
        if (wIdx < vLow) lowlinks.set(v, wIdx);
      }
    }

    if (lowlinks.get(v) === indexes.get(v)) {
      const scc: string[] = [];
      let w: string;
      do {
        w = stack.pop()!;
        onStack.delete(w);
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
  const keys = Object.keys(adj);
  for (let i = 0; i < keys.length; i++) {
    const v = keys[i];
    if (!indexes.has(v)) {
      strongConnect(v);
    }
  }

  return sccs;
}
