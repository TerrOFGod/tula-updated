/**
 * Kahn's topological sort ensuring parents always precede their children
 * while preserving original relative order among ready nodes.
 * Handles orphan parentId references and cycles without dropping nodes.
 */
export function topologicalSortNodes<T extends { id: string; parentId?: string }>(nodes: T[]): T[] {
  if (nodes.length <= 1) return nodes.slice();

  const indexById = new Map<string, number>();
  for (let i = 0; i < nodes.length; i++) {
    indexById.set(nodes[i].id, i);
  }

  const childrenByParent = new Map<string, number[]>();
  const inDegree = new Int32Array(nodes.length);

  for (let i = 0; i < nodes.length; i++) {
    const pid = nodes[i].parentId;
    if (pid && pid !== nodes[i].id && indexById.has(pid)) {
      inDegree[i] = 1;
      let list = childrenByParent.get(pid);
      if (!list) {
        list = [];
        childrenByParent.set(pid, list);
      }
      list.push(i);
    }
  }

  // Min-order queue by original array index so siblings stay stable
  const ready: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    if (inDegree[i] === 0) {
      ready.push(i);
    }
  }

  const result: T[] = [];
  const visited = new Uint8Array(nodes.length);

  while (ready.length > 0) {
    // Pop lowest original index for deterministic order
    let minPos = 0;
    for (let k = 1; k < ready.length; k++) {
      if (ready[k] < ready[minPos]) minPos = k;
    }
    const idx = ready[minPos];
    ready.splice(minPos, 1);

    if (visited[idx]) continue;
    visited[idx] = 1;
    const node = nodes[idx];
    result.push(node);

    const children = childrenByParent.get(node.id);
    if (children) {
      for (let c = 0; c < children.length; c++) {
        const childIdx = children[c];
        inDegree[childIdx]--;
        if (inDegree[childIdx] === 0 && !visited[childIdx]) {
          ready.push(childIdx);
        }
      }
    }
  }

  // Fallback for any cycle: append remaining nodes in original order
  if (result.length < nodes.length) {
    for (let i = 0; i < nodes.length; i++) {
      if (!visited[i]) {
        result.push(nodes[i]);
      }
    }
  }

  return result;
}
