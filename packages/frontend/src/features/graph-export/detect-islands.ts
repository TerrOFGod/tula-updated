import type { Edge, Node } from "@xyflow/react";

export interface RectBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GraphIsland {
  id: string;
  index: number;
  slug: string;
  label: string;
  nodeIds: Set<string>;
  edgeIds: Set<string>;
  nodes: Node[];
  edges: Edge[];
  bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
}

const EXPANDED_STRUCTS = new Set(["entity", "state", "event", "rule", "operator"]);

export function getNodeDimensions(node: Node): { width: number; height: number } {
  const data = (node.data ?? {}) as Record<string, unknown>;
  const struct = typeof data.struct === "string" ? data.struct.toLowerCase() : "";

  const measuredW = node.measured?.width ?? (typeof node.width === "number" ? node.width : undefined);
  const measuredH = node.measured?.height ?? (typeof node.height === "number" ? node.height : undefined);
  if (measuredW && measuredH) {
    return { width: measuredW, height: measuredH };
  }

  if (EXPANDED_STRUCTS.has(struct)) {
    if (!data.expanded) return { width: 72, height: 64 };
    if (typeof data.width === "number" && typeof data.height === "number") {
      return { width: data.width, height: data.height };
    }
    return { width: 200, height: 150 };
  }

  const labelStr = String(data.visualValue ?? data.label ?? "");
  const nameStr = String(data.name ?? "");
  const extraW = Math.max(labelStr.length * 7 + 36, nameStr.length * 6.5 + 16, 114);
  const width = Math.min(220, Math.max(114, extraW));
  const height = 66;
  return { width, height };
}

export function getAbsoluteNodeRect(
  node: Node,
  nodeMap: Map<string, Node>,
  cache?: Map<string, RectBounds>
): RectBounds {
  const cached = cache?.get(node.id);
  if (cached) return cached;

  let x = node.position?.x ?? 0;
  let y = node.position?.y ?? 0;
  let cur: Node | undefined = node;
  let guard = 0;
  while (cur?.parentId && guard < 16) {
    const parent = nodeMap.get(cur.parentId);
    if (!parent) break;
    x += parent.position?.x ?? 0;
    y += parent.position?.y ?? 0;
    cur = parent;
    guard++;
  }

  const { width, height } = getNodeDimensions(node);
  const rect = { x, y, width, height };
  cache?.set(node.id, rect);
  return rect;
}

function sanitizeSlugPart(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_\u0400-\u04FF-]/g, "")
    .replace(/_+/g, "_")
    .replace(/^[_-]+|[_-]+$/g, "")
    .slice(0, 36);
}

function pickIslandLabel(compNodes: Node[], degreeMap: Map<string, number>, fallbackIdx: number): string {
  let bestNode: Node | undefined;
  let bestScore = -1;

  for (let i = 0; i < compNodes.length; i++) {
    const n = compNodes[i];
    const data = (n.data ?? {}) as Record<string, unknown>;
    const rawName = typeof data.name === "string" ? data.name.trim() : "";
    if (!rawName) continue;

    const struct = typeof data.struct === "string" ? data.struct.toLowerCase() : "";
    const deg = degreeMap.get(n.id) ?? 0;
    let score = deg * 2;
    if (struct === "source") score += 20;
    else if (struct === "pool") score += 16;
    else if (struct === "end") score += 12;
    else if (struct === "entity") score += 10;

    if (score > bestScore) {
      bestScore = score;
      bestNode = n;
    }
  }

  if (bestNode) {
    return String((bestNode.data as Record<string, unknown>).name).trim();
  }

  const first = compNodes[0];
  const firstData = (first?.data ?? {}) as Record<string, unknown>;
  const alt =
    (typeof firstData.label === "string" && firstData.label.trim()) ||
    (typeof firstData.struct === "string" && firstData.struct.trim()) ||
    `Island ${fallbackIdx}`;
  return String(alt);
}

/**
 * Splits a ReactFlow graph into weakly connected components ("islands").
 * Considers only visible nodes (`!node.data?.hidden`) and groups edges + `parentId` hierarchy together.
 */
export function detectGraphIslands(nodes: Node[], edges: Edge[]): GraphIsland[] {
  const visibleNodes = nodes.filter((n) => !n.data?.hidden);
  if (visibleNodes.length === 0) return [];

  const nodeMap = new Map<string, Node>();
  const adj = new Map<string, Set<string>>();
  const degreeMap = new Map<string, number>();

  for (let i = 0; i < visibleNodes.length; i++) {
    const n = visibleNodes[i];
    nodeMap.set(n.id, n);
    adj.set(n.id, new Set());
    degreeMap.set(n.id, 0);
  }

  const link = (a: string, b: string) => {
    adj.get(a)?.add(b);
    adj.get(b)?.add(a);
  };

  for (let i = 0; i < visibleNodes.length; i++) {
    const n = visibleNodes[i];
    if (n.parentId && nodeMap.has(n.parentId)) {
      link(n.id, n.parentId);
    }
  }

  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    if (!nodeMap.has(e.source) || !nodeMap.has(e.target)) continue;
    link(e.source, e.target);
    degreeMap.set(e.source, (degreeMap.get(e.source) ?? 0) + 1);
    if (e.source !== e.target) {
      degreeMap.set(e.target, (degreeMap.get(e.target) ?? 0) + 1);
    }
  }

  const visited = new Set<string>();
  const rectCache = new Map<string, RectBounds>();

  interface RawComponent {
    nodeIds: Set<string>;
    nodes: Node[];
    edges: Edge[];
    edgeIds: Set<string>;
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  }

  const components: RawComponent[] = [];

  for (let i = 0; i < visibleNodes.length; i++) {
    const start = visibleNodes[i];
    if (visited.has(start.id)) continue;

    const queue: string[] = [start.id];
    visited.add(start.id);
    const compNodeIds = new Set<string>();
    const compNodes: Node[] = [];

    for (let head = 0; head < queue.length; head++) {
      const id = queue[head];
      const node = nodeMap.get(id)!;
      compNodeIds.add(id);
      compNodes.push(node);

      const neighbors = adj.get(id);
      if (neighbors) {
        for (const nb of neighbors) {
          if (!visited.has(nb)) {
            visited.add(nb);
            queue.push(nb);
          }
        }
      }
    }

    const compEdges: Edge[] = [];
    const compEdgeIds = new Set<string>();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (let j = 0; j < compNodes.length; j++) {
      const r = getAbsoluteNodeRect(compNodes[j], nodeMap, rectCache);
      if (r.x < minX) minX = r.x;
      if (r.y < minY) minY = r.y;
      if (r.x + r.width > maxX) maxX = r.x + r.width;
      if (r.y + r.height + 20 > maxY) maxY = r.y + r.height + 20; // space for below-node name caption
    }

    for (let j = 0; j < edges.length; j++) {
      const e = edges[j];
      if (!compNodeIds.has(e.source) || !compNodeIds.has(e.target)) continue;
      compEdges.push(e);
      compEdgeIds.add(e.id);
      const handlers = (e.data as { positionHandlers?: Array<{ x: number; y: number }> } | undefined)?.positionHandlers;
      if (Array.isArray(handlers)) {
        for (let k = 0; k < handlers.length; k++) {
          const h = handlers[k];
          if (h.x < minX) minX = h.x;
          if (h.y < minY) minY = h.y;
          if (h.x > maxX) maxX = h.x;
          if (h.y > maxY) maxY = h.y;
        }
      }
    }

    if (!Number.isFinite(minX)) {
      minX = 0;
      minY = 0;
      maxX = 200;
      maxY = 120;
    }

    components.push({
      nodeIds: compNodeIds,
      nodes: compNodes,
      edges: compEdges,
      edgeIds: compEdgeIds,
      minX,
      minY,
      maxX,
      maxY,
    });
  }

  // Deterministic reading-order sort (bands of 260px vertically, then left-to-right)
  components.sort((a, b) => {
    const rowA = Math.floor(a.minY / 260);
    const rowB = Math.floor(b.minY / 260);
    if (rowA !== rowB) return rowA - rowB;
    if (a.minX !== b.minX) return a.minX - b.minX;
    return b.nodes.length - a.nodes.length;
  });

  return components.map((comp, idx) => {
    const index = idx + 1;
    const label = pickIslandLabel(comp.nodes, degreeMap, index);
    const num = String(index).padStart(2, "0");
    const slugPart = sanitizeSlugPart(label) || `component_${num}`;
    return {
      id: `island-${num}`,
      index,
      slug: `island-${num}-${slugPart}`,
      label,
      nodeIds: comp.nodeIds,
      edgeIds: comp.edgeIds,
      nodes: comp.nodes,
      edges: comp.edges,
      bounds: {
        minX: comp.minX,
        minY: comp.minY,
        maxX: comp.maxX,
        maxY: comp.maxY,
        width: Math.max(1, Math.ceil(comp.maxX - comp.minX)),
        height: Math.max(1, Math.ceil(comp.maxY - comp.minY)),
      },
    };
  });
}
