import { EdgeBlock, EdgeSubtype, SimEdge, SimNode } from "@tula/shared-types";

export function clampInt(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function getNodeType(node: SimNode | undefined): string {
  if (!node) return "";
  const rawType = String(node.type ?? "");
  const stripped = rawType.endsWith("Node") ? rawType.slice(0, -4) : rawType;
  const t = stripped.toLowerCase();

  if (t === "int" || t === "float" || t === "custom") {
    const struct = String(node.data?.struct ?? "").toLowerCase();
    if (struct) return struct;
  }

  if (t === "" && node.data?.struct) {
    return String(node.data.struct).toLowerCase();
  }

  return t;
}

const EDITABLE_NODE_TYPES = new Set([
  "sourceNode",
  "poolNode",
  "converterNode",
  "stateNode",
  "valueNode",
  "source",
  "pool",
  "converter",
  "state",
  "value",
]);

const EDITABLE_NODE_STRUCTS = new Set([
  "source",
  "pool",
  "converter",
  "state",
  "value",
]);

export interface EdgeResolveIndex {
  nodeMap?: Map<string, { id: string; type?: string; data?: { struct?: string } }>;
  incomingEdgesMap?: Map<
    string,
    Array<{ id: string; source: string; target: string; data?: { value?: number | string; edgeBlock?: string; edgeSubtype?: string } }>
  >;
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
  visited?: Set<string>,
  cache?: Map<string, number>,
  resolveParam?: (paramName: string) => number | undefined,
  index?: EdgeResolveIndex
): number {
  if (visited && visited.has(edge.id)) return 1;

  let cacheKey: string | undefined;
  if (cache) {
    if (!visited || visited.size === 0) {
      cacheKey = edge.id;
    } else if (visited.size === 1) {
      cacheKey = `${edge.id}:${visited.values().next().value}`;
    } else {
      cacheKey = `${edge.id}:${Array.from(visited).sort().join(",")}`;
    }
    const hit = cache.get(cacheKey);
    if (hit !== undefined) {
      return hit;
    }
  }

  const sourceNode = index?.nodeMap
    ? index.nodeMap.get(edge.source)
    : nodes.find((n) => n.id === edge.source);
  const isSourceNodeEditable =
    sourceNode &&
    (EDITABLE_NODE_TYPES.has(sourceNode.type ?? "") ||
      EDITABLE_NODE_STRUCTS.has(String(sourceNode.data?.struct ?? "").toLowerCase()));

  if (isSourceNodeEditable && edge.data?.value !== undefined) {
    let val: number | undefined;
    if (typeof edge.data.value === 'string') {
      const trimmed = edge.data.value.trim();
      const parsed = parseFloat(edge.data.value);
      if (!Number.isNaN(parsed) && trimmed !== '' && isFinite(parsed) && !isNaN(Number(edge.data.value))) {
        val = parsed;
      } else {
        val = resolveParam ? resolveParam(edge.data.value) : undefined;
      }
    } else if (typeof edge.data.value === 'number') {
      val = edge.data.value;
    }

    if (val !== undefined && !Number.isNaN(val)) {
      if (cache && cacheKey !== undefined) {
        cache.set(cacheKey, val);
      }
      return val;
    }
  }

  const activeVisited = visited ?? new Set<string>();
  const activeCache = cache ?? new Map<string, number>();
  if (cacheKey === undefined) {
    if (activeVisited.size === 0) {
      cacheKey = edge.id;
    } else if (activeVisited.size === 1) {
      cacheKey = `${edge.id}:${activeVisited.values().next().value}`;
    } else {
      cacheKey = `${edge.id}:${Array.from(activeVisited).sort().join(",")}`;
    }
  }
  activeVisited.add(edge.id);

  const sourceNodeId = edge.source;
  const incomingEdges = index?.incomingEdgesMap
    ? (index.incomingEdgesMap.get(sourceNodeId) ?? [])
    : edges.filter(
        (e) =>
          e.target === sourceNodeId &&
          e.data?.edgeBlock !== EdgeBlock.Trigger &&
          e.data?.edgeSubtype !== EdgeSubtype.Modifier
      );

  for (const incEdge of incomingEdges) {
    const val = resolveEdgeValue(incEdge, edges, nodes, activeVisited, activeCache, undefined, index);
    if (val > 0) {
      activeCache.set(cacheKey, val);
      return val;
    }
  }

  activeCache.set(cacheKey, 1);
  return 1;
}

export function buildEdgeResolveIndex<
  TEdge extends { id: string; source: string; target: string; data?: { value?: number | string; edgeBlock?: string; edgeSubtype?: string } },
  TNode extends { id: string; type?: string; data?: { struct?: string } },
>(edges: TEdge[], nodes: TNode[]): EdgeResolveIndex {
  const nodeMap = new Map<string, TNode>();
  for (let i = 0; i < nodes.length; i++) {
    nodeMap.set(nodes[i].id, nodes[i]);
  }
  const incomingEdgesMap = new Map<string, TEdge[]>();
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    if (e.data?.edgeBlock === EdgeBlock.Trigger || e.data?.edgeSubtype === EdgeSubtype.Modifier) {
      continue;
    }
    let list = incomingEdgesMap.get(e.target);
    if (!list) {
      list = [];
      incomingEdgesMap.set(e.target, list);
    }
    list.push(e);
  }
  return { nodeMap, incomingEdgesMap };
}

export function resolveAllEdgeValues<
  TEdge extends { id: string; source: string; target: string; data?: { value?: number | string; edgeBlock?: string; edgeSubtype?: string } },
  TNode extends { id: string; type?: string; data?: { struct?: string } },
>(
  edges: TEdge[],
  nodes: TNode[],
  resolveParam?: (paramName: string) => number | undefined
): Map<string, number> {
  const index = buildEdgeResolveIndex(edges, nodes);
  const cache = new Map<string, number>();
  const result = new Map<string, number>();
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    result.set(edge.id, resolveEdgeValue(edge, edges, nodes, undefined, cache, resolveParam, index));
  }
  return result;
}
