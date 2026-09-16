import { EdgeBlock, EdgeSubtype, SimEdge, SimNode } from "@tula/shared-types";

export function clampInt(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function getNodeType(node: SimNode | undefined): string {
  if (!node) return "";
  let t = String(node.type ?? "").replace(/Node$/, "").toLowerCase();
  
  if (t === "int" || t === "float" || t === "custom") {
     const struct = String(node.data?.struct ?? "").toLowerCase();
     if (struct) return struct;
  }
  
  if (t === "" && node.data?.struct) {
     return String(node.data.struct).toLowerCase();
  }

  return t;
}

export const isTriggerEdge = (edge: SimEdge): boolean => edge.data?.edgeBlock === EdgeBlock.Trigger;
export const isConditionalEdge = (edge: SimEdge): boolean => edge.data?.edgeSubtype === EdgeSubtype.Conditional;
export const isProbabilisticEdge = (edge: SimEdge): boolean => {
  if (edge.data?.edgeSubtype === EdgeSubtype.Probabilistic) return true;
  if (edge.data?.edgeSubtype && edge.data.edgeSubtype !== EdgeSubtype.Probabilistic) return false;
  if (typeof edge.data?.probabilityValue === 'string' && edge.data.probabilityValue.trim() !== '') return true;
  const p1 = Number(edge.data?.probabilityValue);
  const p2 = Number(edge.data?.probability);
  return (!Number.isNaN(p1) && p1 > 0) || (!Number.isNaN(p2) && p2 > 0);
};
export const isModifierEdge = (edge: SimEdge): boolean => edge.data?.edgeSubtype === EdgeSubtype.Modifier;

export function resolveEdgeValue(
  edge: { id: string; source: string; target: string; data?: { value?: number | string; edgeBlock?: string; edgeSubtype?: string } },
  edges: Array<{ id: string; source: string; target: string; data?: { value?: number | string; edgeBlock?: string; edgeSubtype?: string } }>,
  nodes: Array<{ id: string; type?: string; data?: { struct?: string } }>,
  visited: Set<string> = new Set(),
  cache: Map<string, number> = new Map(),
  resolveParam?: (paramName: string) => number | undefined
): number {
  const cacheKey = `${edge.id}:${Array.from(visited).sort().join(",")}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)!;
  }

  if (visited.has(edge.id)) return 1;
  visited.add(edge.id);

  const sourceNode = nodes.find((n) => n.id === edge.source);
  const isSourceNodeEditable = sourceNode && (
    ["sourceNode", "poolNode", "converterNode", "stateNode", "valueNode", "source", "pool", "converter", "state", "value"].includes(sourceNode.type ?? "") ||
    ["source", "pool", "converter", "state", "value"].includes(String(sourceNode.data?.struct ?? "").toLowerCase())
  );

  if (isSourceNodeEditable && edge.data?.value !== undefined) {
    let val: number | undefined;
    if (typeof edge.data.value === 'string') {
      const parsed = parseFloat(edge.data.value);
      if (!Number.isNaN(parsed) && edge.data.value.trim() !== '' && isFinite(parsed) && !isNaN(Number(edge.data.value))) {
        val = parsed;
      } else {
        val = resolveParam ? resolveParam(edge.data.value) : undefined;
      }
    } else if (typeof edge.data.value === 'number') {
      val = edge.data.value;
    }
    
    if (val !== undefined && !Number.isNaN(val)) {
      cache.set(cacheKey, val);
      return val;
    }
  }

  const sourceNodeId = edge.source;
  const incomingEdges = edges.filter(
    (e) =>
      e.target === sourceNodeId &&
      e.data?.edgeBlock !== EdgeBlock.Trigger &&
      e.data?.edgeSubtype !== EdgeSubtype.Modifier
  );

  for (const incEdge of incomingEdges) {
    const val = resolveEdgeValue(incEdge, edges, nodes, visited, cache);
    if (val > 0) {
      cache.set(cacheKey, val);
      return val;
    }
  }

  cache.set(cacheKey, 1);
  return 1;
}
