/**
 * Tarjan's algorithm to find Strongly Connected Components (SCC) in a directed graph.
 * Iterative implementation avoids call-stack overflows on deep graphs while preserving
 * exact DFS visitation order and SCC output.
 */
export function findSCCs(adj: Record<string, string[]>): string[][] {
  const indexes = new Map<string, number>();
  const lowlinks = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  let index = 0;
  const sccs: string[][] = [];

  const callStack: Array<{ v: string; neighbors: string[]; i: number }> = [];

  const keys = Object.keys(adj);
  for (let k = 0; k < keys.length; k++) {
    const startNode = keys[k];
    if (indexes.has(startNode)) continue;

    const startIdx = index++;
    indexes.set(startNode, startIdx);
    lowlinks.set(startNode, startIdx);
    stack.push(startNode);
    onStack.add(startNode);
    callStack.push({ v: startNode, neighbors: adj[startNode] || [], i: 0 });

    while (callStack.length > 0) {
      const frame = callStack[callStack.length - 1];
      const { v, neighbors } = frame;

      if (frame.i < neighbors.length) {
        const w = neighbors[frame.i++];
        const wIdx = indexes.get(w);
        if (wIdx === undefined) {
          const nextIdx = index++;
          indexes.set(w, nextIdx);
          lowlinks.set(w, nextIdx);
          stack.push(w);
          onStack.add(w);
          callStack.push({ v: w, neighbors: adj[w] || [], i: 0 });
        } else if (onStack.has(w)) {
          const vLow = lowlinks.get(v)!;
          if (wIdx < vLow) lowlinks.set(v, wIdx);
        }
      } else {
        if (lowlinks.get(v) === indexes.get(v)) {
          const scc: string[] = [];
          let w: string;
          do {
            w = stack.pop()!;
            onStack.delete(w);
            scc.push(w);
          } while (w !== v);

          if (scc.length > 1 || (scc.length === 1 && neighbors.includes(scc[0]))) {
            sccs.push(scc);
          }
        }

        callStack.pop();
        if (callStack.length > 0) {
          const parent = callStack[callStack.length - 1].v;
          const vLow = lowlinks.get(v)!;
          if (vLow < lowlinks.get(parent)!) {
            lowlinks.set(parent, vLow);
          }
        }
      }
    }
  }

  return sccs;
}
