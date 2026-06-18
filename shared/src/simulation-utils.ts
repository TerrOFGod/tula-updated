import { EdgeBlock, EdgeSubtype } from "./enums";
import { SimEdge, SimNode } from "./simulation-types";

export function clampInt(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function getNodeType(node: SimNode | undefined): string {
  return String(node?.type ?? "").toLowerCase();
}

export const isTriggerEdge = (edge: SimEdge): boolean => edge.data?.edgeBlock === EdgeBlock.Trigger;
export const isConditionalEdge = (edge: SimEdge): boolean => edge.data?.edgeSubtype === EdgeSubtype.Conditional;
export const isProbabilisticEdge = (edge: SimEdge): boolean =>
  edge.data?.edgeSubtype === EdgeSubtype.Probabilistic ||
  typeof edge.data?.probabilityValue === 'number' ||
  typeof edge.data?.probability === "number";
export const isModifierEdge = (edge: SimEdge): boolean => edge.data?.edgeSubtype === EdgeSubtype.Modifier;

export function resolveEdgeValue(
  edge: { id: string; source: string; target: string; data?: { value?: number; edgeBlock?: string; edgeSubtype?: string } },
  edges: Array<{ id: string; source: string; target: string; data?: { value?: number; edgeBlock?: string; edgeSubtype?: string } }>,
  nodes: Array<{ id: string; type?: string; data?: { struct?: string } }>,
  visited: Set<string> = new Set()
): number {
  if (visited.has(edge.id)) return 1;
  visited.add(edge.id);

  const sourceNode = nodes.find((n) => n.id === edge.source);
  const isSourceNodeEditable = sourceNode && (
    ["sourceNode", "poolNode", "converterNode", "stateNode", "valueNode", "source", "pool", "converter", "state", "value"].includes(sourceNode.type ?? "") ||
    ["source", "pool", "converter", "state", "value"].includes(String(sourceNode.data?.struct ?? "").toLowerCase())
  );

  if (isSourceNodeEditable && typeof edge.data?.value === "number") {
    return edge.data.value;
  }

  const sourceNodeId = edge.source;
  const incomingEdges = edges.filter(
    (e) =>
      e.target === sourceNodeId &&
      e.data?.edgeBlock !== EdgeBlock.Trigger &&
      e.data?.edgeSubtype !== EdgeSubtype.Modifier
  );

  for (const incEdge of incomingEdges) {
    const val = resolveEdgeValue(incEdge, edges, nodes, visited);
    if (val > 0) {
      return val;
    }
  }

  return 1;
}
