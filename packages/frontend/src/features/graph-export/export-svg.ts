import { Position, type Edge, type Node } from "@xyflow/react";
import { EdgeBlock, EdgeSubtype, Parameter, StructType } from "@tula/shared-types";
import {
  buildEdgePoints,
  buildEdgeSegments,
  computeParallelCurveOffset,
  formatEdgeBadgeText,
  getEdgeCenter,
  getEdgeStyle,
} from "@/features/edges/model/edge.model";
import type { PositionHandler, EdgePathType } from "@/features/edges/model/edge.types";
import { getAbsoluteNodeRect, type RectBounds } from "./detect-islands";

export type SvgBackgroundMode = "transparent" | "white";

export interface SvgExportOptions {
  nodes: Node[];
  edges: Edge[];
  nodeIds?: Set<string>;
  edgeIds?: Set<string>;
  parameters?: Parameter[];
  resolvedEdgeValues?: Record<string, number>;
  frequencies?: Record<string, number>;
  endProbabilities?: Record<string, { p_N: number; ci: number }>;
  topKPaths?: string[][];
  background?: SvgBackgroundMode;
  padding?: number;
  includeOverlays?: boolean;
}

export interface SvgExportResult {
  svg: string;
  width: number;
  height: number;
  nodeCount: number;
  edgeCount: number;
}

interface NodePaletteStyle {
  fill: string;
  stroke: string;
  text: string;
  subText: string;
  rx: number;
  strokeWidth: number;
  dashArray?: string;
}

const FONT_SANS = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

function escapeXml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtNum(n: number): number {
  return Math.round(n * 100) / 100;
}

function getNodePalette(struct: string, isReference: boolean, endType?: string): NodePaletteStyle {
  if (isReference) {
    return {
      fill: "#eff6ff",
      stroke: "#60a5fa",
      text: "#172554",
      subText: "#1d4ed8",
      rx: 12,
      strokeWidth: 1.8,
      dashArray: "5,4",
    };
  }

  switch (struct) {
    case "source":
      return { fill: "#dcfce7", stroke: "#16a34a", text: "#052e16", subText: "#166534", rx: 12, strokeWidth: 1.5 };
    case "pool":
      return { fill: "#dbeafe", stroke: "#2563eb", text: "#172554", subText: "#1e40af", rx: 12, strokeWidth: 1.5 };
    case "consumer":
      return { fill: "#ffedd5", stroke: "#ea580c", text: "#431407", subText: "#9a3412", rx: 12, strokeWidth: 1.5 };
    case "converter":
      return { fill: "#f3e8ff", stroke: "#9333ea", text: "#3b0764", subText: "#6b21a8", rx: 12, strokeWidth: 1.5 };
    case "gate":
      return { fill: "#fef3c7", stroke: "#d97706", text: "#451a03", subText: "#92400e", rx: 8, strokeWidth: 1.5 };
    case "delay":
      return { fill: "#e0e7ff", stroke: "#4f46e5", text: "#1e1b4b", subText: "#3730a3", rx: 24, strokeWidth: 1.5 };
    case "trigger":
      return { fill: "#cffafe", stroke: "#06b6d4", text: "#083344", subText: "#155e75", rx: 16, strokeWidth: 1.5, dashArray: "5,4" };
    case "end":
      if (endType === "win") {
        return { fill: "#dcfce7", stroke: "#10b981", text: "#052e16", subText: "#047857", rx: 12, strokeWidth: 2 };
      }
      if (endType === "lose") {
        return { fill: "#fee2e2", stroke: "#ef4444", text: "#450a0a", subText: "#b91c1c", rx: 12, strokeWidth: 2 };
      }
      return { fill: "#f1f5f9", stroke: "#64748b", text: "#0f172a", subText: "#475569", rx: 12, strokeWidth: 2 };
    case "spawner":
      return { fill: "#fae8ff", stroke: "#c026d3", text: "#4a044e", subText: "#86198f", rx: 12, strokeWidth: 1.5 };
    case "entity":
      return { fill: "#d1fae5", stroke: "#059669", text: "#064e3b", subText: "#047857", rx: 12, strokeWidth: 1.5 };
    case "state":
      return { fill: "#e0f2fe", stroke: "#0284c7", text: "#0c4a6e", subText: "#0369a1", rx: 12, strokeWidth: 1.5 };
    case "event":
      return { fill: "#fef3c7", stroke: "#f59e0b", text: "#451a03", subText: "#b45309", rx: 12, strokeWidth: 1.5 };
    case "rule":
      return { fill: "#ffe4e6", stroke: "#e11d48", text: "#4c0519", subText: "#be123c", rx: 12, strokeWidth: 1.5 };
    case "operator":
      return { fill: "#f1f5f9", stroke: "#64748b", text: "#0f172a", subText: "#475569", rx: 12, strokeWidth: 1.5 };
    default:
      return { fill: "#f8fafc", stroke: "#94a3b8", text: "#0f172a", subText: "#475569", rx: 12, strokeWidth: 1.5 };
  }
}

function getLucideIconPaths(struct: string, gateType?: string): string {
  if (struct === "gate" && gateType === "probabilistic") {
    return `<rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>`;
  }
  switch (struct) {
    case "source":
      return `<polygon points="6 3 20 12 6 21 6 3"/>`;
    case "pool":
      return `<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>`;
    case "consumer":
      return `<path d="M12 17V3"/><path d="m6 11 6 6 6-6"/><path d="M19 21H5"/>`;
    case "converter":
      return `<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>`;
    case "gate":
      return `<circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/><path d="M12 12v3"/>`;
    case "delay":
      return `<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>`;
    case "trigger":
      return `<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>`;
    case "end":
      return `<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>`;
    case "spawner":
      return `<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>`;
    case "entity":
      return `<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>`;
    case "state":
      return `<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>`;
    case "event":
      return `<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>`;
    case "rule":
      return `<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>`;
    case "operator":
      return `<path d="M18 7V4H6l6 8-6 8h12v-3"/>`;
    default:
      return `<circle cx="12" cy="12" r="7"/>`;
  }
}

function normalizeHandleSide(handleId: string | null | undefined): "top" | "right" | "bottom" | "left" | null {
  if (!handleId) return null;
  const h = handleId.toLowerCase();
  if (h.includes("top")) return "top";
  if (h.includes("right")) return "right";
  if (h.includes("bottom")) return "bottom";
  if (h.includes("left")) return "left";
  return null;
}

function sideToPosition(side: "top" | "right" | "bottom" | "left"): Position {
  switch (side) {
    case "top":
      return Position.Top;
    case "right":
      return Position.Right;
    case "bottom":
      return Position.Bottom;
    case "left":
      return Position.Left;
  }
}

function getHandlePoint(rect: RectBounds, side: "top" | "right" | "bottom" | "left"): [number, number] {
  switch (side) {
    case "top":
      return [rect.x + rect.width / 2, rect.y];
    case "right":
      return [rect.x + rect.width, rect.y + rect.height / 2];
    case "bottom":
      return [rect.x + rect.width / 2, rect.y + rect.height];
    case "left":
      return [rect.x, rect.y + rect.height / 2];
  }
}

function inferHandleSides(
  srcRect: RectBounds,
  tgtRect: RectBounds,
  rawSrcHandle?: string | null,
  rawTgtHandle?: string | null
): { srcSide: "top" | "right" | "bottom" | "left"; tgtSide: "top" | "right" | "bottom" | "left" } {
  let srcSide = normalizeHandleSide(rawSrcHandle);
  let tgtSide = normalizeHandleSide(rawTgtHandle);

  const sx = srcRect.x + srcRect.width / 2;
  const sy = srcRect.y + srcRect.height / 2;
  const tx = tgtRect.x + tgtRect.width / 2;
  const ty = tgtRect.y + tgtRect.height / 2;
  const dx = tx - sx;
  const dy = ty - sy;

  if (!srcSide) {
    if (Math.abs(dx) >= Math.abs(dy)) srcSide = dx >= 0 ? "right" : "left";
    else srcSide = dy >= 0 ? "bottom" : "top";
  }
  if (!tgtSide) {
    if (Math.abs(dx) >= Math.abs(dy)) tgtSide = dx >= 0 ? "left" : "right";
    else tgtSide = dy >= 0 ? "top" : "bottom";
  }
  return { srcSide, tgtSide };
}

function buildExprFormatter(parameters: Parameter[] | undefined): (expr: string) => string {
  if (!parameters || parameters.length === 0) return (expr: string) => expr;
  const replacements: Array<[string, string]> = [];
  for (let i = 0; i < parameters.length; i++) {
    const p = parameters[i];
    if (p.id && p.name) {
      replacements.push([p.id, p.name]);
    }
  }
  if (replacements.length === 0) return (expr: string) => expr;
  return (expr: string) => {
    let out = expr;
    for (let i = 0; i < replacements.length; i++) {
      const [id, name] = replacements[i];
      if (out.includes(id)) {
        out = out.split(id).join(name);
      }
    }
    return out;
  };
}

/**
 * Serializes the selected graph or island to standalone native vector SVG
 * without using `<foreignObject>`. Suitable for transparent or white-paper publication figures.
 */
export function buildGraphSvg(options: SvgExportOptions): SvgExportResult {
  const {
    nodes,
    edges,
    nodeIds,
    edgeIds,
    parameters = [],
    resolvedEdgeValues = {},
    frequencies = {},
    endProbabilities = {},
    topKPaths = [],
    background = "transparent",
    padding = 28,
    includeOverlays = false,
  } = options;

  // 1. Strict isolation filter for nodes
  const exportedNodes: Node[] = [];
  const exportedNodeMap = new Map<string, Node>();
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.data?.hidden) continue;
    if (nodeIds && !nodeIds.has(n.id)) continue;
    exportedNodes.push(n);
    exportedNodeMap.set(n.id, n);
  }

  // Build full map for parentId lookups even if parent is outside, though island includes hierarchy
  const allNodeMap = new Map<string, Node>();
  for (let i = 0; i < nodes.length; i++) {
    allNodeMap.set(nodes[i].id, nodes[i]);
  }

  // 2. Strict isolation filter for edges
  const exportedEdges: Edge[] = [];
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    if (edgeIds && !edgeIds.has(e.id)) continue;
    if (!exportedNodeMap.has(e.source) || !exportedNodeMap.has(e.target)) continue;
    exportedEdges.push(e);
  }

  if (exportedNodes.length === 0) {
    const emptyW = 320;
    const emptyH = 120;
    const bgRect = background === "white" ? `<rect x="0" y="0" width="${emptyW}" height="${emptyH}" fill="#ffffff"/>` : "";
    return {
      svg: `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${emptyW}" height="${emptyH}" viewBox="0 0 ${emptyW} ${emptyH}">${bgRect}</svg>`,
      width: emptyW,
      height: emptyH,
      nodeCount: 0,
      edgeCount: 0,
    };
  }

  // 3. Precompute absolute bounding rects and target lookup map
  const rectCache = new Map<string, RectBounds>();
  for (let i = 0; i < exportedNodes.length; i++) {
    getAbsoluteNodeRect(exportedNodes[i], allNodeMap, rectCache);
  }

  // Parallel edge grouping strictly within the exported subset
  const parallelGroups = new Map<string, Edge[]>();
  for (let i = 0; i < exportedEdges.length; i++) {
    const e = exportedEdges[i];
    if (e.source === e.target) continue;
    const key = e.source <= e.target ? `${e.source}\0${e.target}` : `${e.target}\0${e.source}`;
    const list = parallelGroups.get(key);
    if (list) list.push(e);
    else parallelGroups.set(key, [e]);
  }
  const parallelSlotByEdgeId = new Map<string, { index: number; count: number }>();
  for (const group of parallelGroups.values()) {
    for (let i = 0; i < group.length; i++) {
      parallelSlotByEdgeId.set(group[i].id, { index: i, count: group.length });
    }
  }

  // Top-K overlays
  const top1Edges = includeOverlays && topKPaths.length > 0 ? new Set(topKPaths[0] || []) : null;
  const topOtherEdges = includeOverlays && topKPaths.length > 1 ? new Set(topKPaths.slice(1).flat()) : null;

  const formatExpr = buildExprFormatter(parameters);

  // Track exact bounding box across all visual elements
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const expandBounds = (x1: number, y1: number, x2: number, y2: number) => {
    if (x1 < minX) minX = x1;
    if (y1 < minY) minY = y1;
    if (x2 > maxX) maxX = x2;
    if (y2 > maxY) maxY = y2;
  };

  for (let i = 0; i < exportedNodes.length; i++) {
    const n = exportedNodes[i];
    const r = rectCache.get(n.id)!;
    const data = (n.data ?? {}) as Record<string, unknown>;
    const nameStr = typeof data.name === "string" ? data.name.trim() : "";
    const extraBottom = nameStr ? 22 : 4;
    const extraCaptionHalf = nameStr ? Math.max(r.width / 2, (nameStr.length * 6.8) / 2 + 8) : r.width / 2;
    const cx = r.x + r.width / 2;
    expandBounds(Math.min(r.x - 6, cx - extraCaptionHalf), r.y - 10, Math.max(r.x + r.width + 6, cx + extraCaptionHalf), r.y + r.height + extraBottom);
  }

  // Prepare SVG defs for markers keyed by (kind, strokeColor)
  const markerMap = new Map<string, { id: string; kind: "resource" | "trigger" | "modifier"; color: string }>();
  const ensureMarker = (edgeBlock: EdgeBlock, edgeSubtype: EdgeSubtype, strokeColor: string): string => {
    const kind: "resource" | "trigger" | "modifier" =
      edgeSubtype === EdgeSubtype.Modifier
        ? "modifier"
        : edgeBlock === EdgeBlock.Trigger
        ? "trigger"
        : "resource";
    const key = `${kind}:${strokeColor}`;
    const existing = markerMap.get(key);
    if (existing) return existing.id;
    const safeColor = strokeColor.replace(/[^a-zA-Z0-9]/g, "");
    const id = `m-${kind}-${safeColor}-${markerMap.size}`;
    markerMap.set(key, { id, kind, color: strokeColor });
    return id;
  };

  // Render Edges
  const edgeElements: string[] = [];
  const edgeBadgeElements: string[] = [];

  for (let i = 0; i < exportedEdges.length; i++) {
    const edge = exportedEdges[i];
    const srcRect = rectCache.get(edge.source);
    const tgtRect = rectCache.get(edge.target);
    if (!srcRect || !tgtRect) continue;

    const data = (edge.data ?? {}) as Record<string, unknown>;
    const edgeType = ((data.type as EdgePathType | undefined) ?? "bezier");
    const handlers = (Array.isArray(data.positionHandlers) ? data.positionHandlers : []) as PositionHandler[];
    const edgeBlock = ((data.edgeBlock as EdgeBlock | undefined) ?? EdgeBlock.Resource);
    const edgeSubtype = ((data.edgeSubtype as EdgeSubtype | undefined) ?? EdgeSubtype.Default);
    const isSelfLoop = edge.source === edge.target;

    const { srcSide, tgtSide } = inferHandleSides(srcRect, tgtRect, edge.sourceHandle, edge.targetHandle);
    const [sx, sy] = getHandlePoint(srcRect, srcSide);
    const [tx, ty] = getHandlePoint(tgtRect, tgtSide);

    const slot = parallelSlotByEdgeId.get(edge.id);
    const parallelOffset =
      handlers.length > 0 || isSelfLoop || !slot || slot.count <= 1
        ? 0
        : computeParallelCurveOffset(edge.source, edge.target, slot.index, slot.count);

    const points = buildEdgePoints(sx, sy, tx, ty, handlers);
    const segments = buildEdgeSegments(
      points,
      edgeType,
      sideToPosition(srcSide),
      sideToPosition(tgtSide),
      parallelOffset,
      isSelfLoop
    );
    const center = getEdgeCenter(points, parallelOffset, isSelfLoop);

    for (let k = 0; k < points.length; k++) {
      expandBounds(points[k][0] - 8, points[k][1] - 8, points[k][0] + 8, points[k][1] + 8);
    }
    if (isSelfLoop) {
      expandBounds(sx - 40, sy - 72, tx + 64, ty + 16);
    } else if (parallelOffset !== 0) {
      expandBounds(center.x - 12, center.y - 12, center.x + 12, center.y + 12);
    }

    let overrideStyle: { stroke?: string; opacity?: number; strokeWidth?: number } | undefined;
    if (top1Edges?.has(edge.id)) {
      overrideStyle = { stroke: "#ef4444", strokeWidth: 3.8 };
    } else if (topOtherEdges?.has(edge.id)) {
      overrideStyle = { stroke: "#f97316", strokeWidth: 2.5 };
    } else if (top1Edges) {
      overrideStyle = { opacity: 0.3 };
    }

    const style = getEdgeStyle(
      edgeBlock,
      edgeSubtype,
      false,
      Boolean(data.toBeDeleted),
      2,
      includeOverlays ? Boolean(data.deadlocked) : false,
      includeOverlays ? Boolean(data.highlighted) : false,
      includeOverlays ? frequencies[edge.id] : undefined,
      false,
      false,
      overrideStyle
    );

    const stroke = String(style.stroke || "#334155");
    const strokeWidth = Number(style.strokeWidth || 2);
    const dashArray = style.strokeDasharray && style.strokeDasharray !== "none" ? String(style.strokeDasharray) : "";
    const opacity = style.opacity !== undefined ? Number(style.opacity) : 1;
    const markerId = ensureMarker(edgeBlock, edgeSubtype, stroke);

    for (let sIdx = 0; sIdx < segments.length; sIdx++) {
      const isLast = sIdx === segments.length - 1;
      edgeElements.push(
        `<path d="${escapeXml(segments[sIdx])}" fill="none" stroke="${escapeXml(stroke)}" stroke-width="${strokeWidth}"` +
          (dashArray ? ` stroke-dasharray="${escapeXml(dashArray)}"` : "") +
          (opacity < 1 ? ` stroke-opacity="${opacity}"` : "") +
          ` stroke-linecap="round" stroke-linejoin="round"` +
          (isLast ? ` marker-end="url(#${markerId})"` : "") +
          `/>`
      );
    }

    // Edge value pill (always horizontal 0 deg)
    const badgeText = formatEdgeBadgeText(
      edgeSubtype,
      data,
      edgeBlock === EdgeBlock.Trigger,
      formatExpr,
      resolvedEdgeValues[edge.id]
    );

    if (badgeText) {
      const pillW = Math.max(24, Math.round(badgeText.length * 6.8 + 14));
      const pillH = 20;
      const px = fmtNum(center.x - pillW / 2);
      const py = fmtNum(center.y - pillH / 2);
      expandBounds(px - 4, py - 4, px + pillW + 4, py + pillH + 4);

      const isTrigger = edgeBlock === EdgeBlock.Trigger;
      const pillFill = isTrigger ? "#eef2ff" : "#ffffff";
      const pillStroke = isTrigger ? "#a5b4fc" : "#cbd5e1";
      const pillTextFill = isTrigger ? "#3730a3" : "#1e293b";

      edgeBadgeElements.push(
        `<g${opacity < 1 ? ` opacity="${opacity}"` : ""}>` +
          `<rect x="${px}" y="${py}" width="${pillW}" height="${pillH}" rx="6" fill="${pillFill}" stroke="${pillStroke}" stroke-width="1"/>` +
          `<text x="${fmtNum(center.x)}" y="${fmtNum(center.y + 3.5)}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="${pillTextFill}">${escapeXml(badgeText)}</text>` +
        `</g>`
      );
    }
  }

  // Render Nodes (sort parents/groups before children)
  const sortedNodes = [...exportedNodes].sort((a, b) => {
    const aIsParent = a.parentId ? 1 : 0;
    const bIsParent = b.parentId ? 1 : 0;
    return aIsParent - bIsParent;
  });

  const nodeElements: string[] = [];
  for (let i = 0; i < sortedNodes.length; i++) {
    const node = sortedNodes[i];
    const r = rectCache.get(node.id)!;
    const data = (node.data ?? {}) as Record<string, unknown>;
    const rawStruct = typeof data.struct === "string" ? data.struct.toLowerCase() : "";
    const isReference = node.type === "referenceNode" || Boolean(data.isReference);
    const endType = typeof data.endType === "string" ? data.endType : undefined;
    const gateType = typeof data.gateType === "string" ? data.gateType : undefined;
    const palette = getNodePalette(rawStruct, isReference, endType);

    let strokeColor = palette.stroke;
    let strokeWidth = palette.strokeWidth;
    if (includeOverlays && data.deadlocked) {
      strokeColor = "#ef4444";
      strokeWidth = 2.5;
    } else if (includeOverlays && data.highlighted) {
      strokeColor = "#14b8a6";
      strokeWidth = 2.5;
    }

    const x = fmtNum(r.x);
    const y = fmtNum(r.y);
    const w = fmtNum(r.width);
    const h = fmtNum(r.height);
    const cx = fmtNum(r.x + r.width / 2);
    const toBeDeleted = Boolean(data.toBeDeleted);
    const simFreq = includeOverlays ? frequencies[node.id] : undefined;
    const clusterColor = includeOverlays && typeof data.clusterColor === "string" ? data.clusterColor : undefined;

    const parts: string[] = [];

    // SimTrace halo ring
    if (simFreq !== undefined) {
      const alpha = (0.3 + simFreq * 0.6).toFixed(2);
      parts.push(
        `<rect x="${fmtNum(x - 3)}" y="${fmtNum(y - 3)}" width="${fmtNum(w + 6)}" height="${fmtNum(h + 6)}" rx="${palette.rx + 2}" fill="none" stroke="#10b981" stroke-opacity="${alpha}" stroke-width="3"/>`
      );
    }

    // Main node body
    parts.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${palette.rx}" fill="${palette.fill}" stroke="${strokeColor}" stroke-width="${strokeWidth}"` +
        (palette.dashArray ? ` stroke-dasharray="${palette.dashArray}"` : "") +
        `/>`
    );

    // Cluster accent bar inside top of node
    if (clusterColor) {
      parts.push(
        `<rect x="${fmtNum(x + 12)}" y="${fmtNum(y + 1)}" width="${fmtNum(Math.max(12, w - 24))}" height="3.5" rx="1.75" fill="${escapeXml(clusterColor)}"/>`
      );
    }

    // Content layout inside node box
    const isPoolOrRef = node.type === "poolNode" || node.type === "referenceNode";
    const valueLabel = data.visualValue !== undefined ? String(data.visualValue) : String(data.label ?? "");

    // Compute subtitle details
    let subLine = "";
    let poolFillPct: number | null = null;
    if (rawStruct === "source") {
      const dist = String(data.distributionType ?? "");
      if (dist === "temporal") {
        subLine = `t≥${data.startTurn ?? 0} · /${data.interval ?? 1}t`;
      } else if (dist === "normal") {
        subLine = `N(${data.mean ?? 0}, ${data.stddev ?? 1})`;
      } else if (dist === "exponential") {
        subLine = `exp(λ=${data.rate ?? 1})`;
      } else if (dist) {
        subLine = dist;
      }
    } else if (rawStruct === "gate") {
      if (gateType) subLine = gateType === "probabilistic" ? "chance" : "branch";
    } else if (rawStruct === "end") {
      const ep = includeOverlays ? endProbabilities[node.id] : undefined;
      if (ep) {
        subLine = `${endType ? `${endType} · ` : ""}${(ep.p_N * 100).toFixed(1)}%`;
      } else if (endType) {
        subLine = endType.toUpperCase();
      }
    } else if (rawStruct === "pool") {
      if (data.type === "int" && Array.isArray(data.range) && data.range.length === 2) {
        const [min, max] = data.range as [number, number];
        subLine = `${min}–${max}`;
        if (max > min) {
          const cur = Number(data.visualValue ?? data.value ?? 0);
          poolFillPct = Math.max(0, Math.min(100, ((cur - min) / (max - min)) * 100));
        }
      } else if (data.type === "list" && data.listType) {
        subLine = `List<${data.listType}>`;
      } else if (typeof data.type === "string" && data.type) {
        subLine = data.type;
      }
    } else if (rawStruct === "delay" && data.delaySteps !== undefined) {
      const steps = Number(data.delaySteps);
      subLine = `${steps} ${steps === 1 ? "step" : "steps"}`;
    } else if (rawStruct === "trigger") {
      const targetId = (data.targetSourceId as string | undefined) || (data.triggerEvent as string | undefined);
      if (targetId) {
        const tgt = allNodeMap.get(targetId);
        const tData = (tgt?.data ?? {}) as Record<string, unknown>;
        const tgtName = (typeof tData.name === "string" && tData.name.trim()) || targetId;
        subLine = `→ ${tgtName.slice(0, 14)}`;
      }
    }

    const iconPaths = getLucideIconPaths(rawStruct, gateType);
    const hasSubLine = Boolean(subLine);
    const hasProgress = poolFillPct !== null;

    // Vertical centering inside node box
    const centerY = r.y + r.height / 2;
    const headerY = hasSubLine || hasProgress ? centerY - 6 : centerY;

    if (isPoolOrRef) {
      // Icon + bold value centered horizontally
      const valText = escapeXml(valueLabel || "0");
      const approxValW = Math.min(w - 30, valueLabel.length * 8.5);
      const totalHeaderW = 14 + 5 + approxValW;
      const iconX = fmtNum(cx - totalHeaderW / 2);
      const iconY = fmtNum(headerY - 7);
      const textX = fmtNum(cx - totalHeaderW / 2 + 19 + approxValW / 2);

      parts.push(
        `<g transform="translate(${iconX},${iconY}) scale(0.583)" fill="none" stroke="${palette.text}" stroke-opacity="0.72" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${iconPaths}</g>`
      );
      parts.push(
        `<text x="${textX}" y="${fmtNum(headerY + 5)}" text-anchor="middle" font-family="${FONT_MONO}" font-size="15" font-weight="700" fill="${palette.text}">${valText}</text>`
      );
    } else {
      const iconSize = 18;
      const iconX = fmtNum(cx - iconSize / 2);
      const iconY = fmtNum(headerY - iconSize / 2);
      parts.push(
        `<g transform="translate(${iconX},${iconY}) scale(0.75)" fill="none" stroke="${palette.text}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPaths}</g>`
      );
    }

    if (hasProgress && poolFillPct !== null) {
      const barW = Math.max(40, w - 24);
      const barX = fmtNum(x + 12);
      const barY = fmtNum(headerY + 11);
      const fillW = fmtNum((barW * poolFillPct) / 100);
      parts.push(
        `<rect x="${barX}" y="${barY}" width="${fmtNum(barW)}" height="4" rx="2" fill="#bfdbfe"/>`
      );
      if (fillW > 0) {
        parts.push(
          `<rect x="${barX}" y="${barY}" width="${fillW}" height="4" rx="2" fill="#2563eb"/>`
        );
      }
    }

    if (hasSubLine) {
      const subY = hasProgress ? fmtNum(headerY + 25) : fmtNum(headerY + 19);
      parts.push(
        `<text x="${cx}" y="${subY}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" fill="${palette.subText}">${escapeXml(subLine)}</text>`
      );
    }

    // Top-left Reference / Lock / SimTrace badge
    if (simFreq !== undefined) {
      const pctText = `${Math.round(simFreq * 100)}%`;
      parts.push(
        `<rect x="${fmtNum(x + 4)}" y="${fmtNum(y - 9)}" width="30" height="15" rx="7.5" fill="#059669" stroke="#ffffff" stroke-width="1"/>` +
          `<text x="${fmtNum(x + 19)}" y="${fmtNum(y + 2)}" text-anchor="middle" font-family="${FONT_SANS}" font-size="8.5" font-weight="700" fill="#ffffff">${pctText}</text>`
      );
    } else if (isReference) {
      parts.push(
        `<circle cx="${fmtNum(x + 3)}" cy="${fmtNum(y + 3)}" r="7.5" fill="#dbeafe" stroke="#60a5fa" stroke-width="1"/>` +
          `<g transform="translate(${fmtNum(x - 2)},${fmtNum(y - 2)}) scale(0.42)" fill="none" stroke="#1d4ed8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/></g>`
      );
    } else if (rawStruct === "pool" && data.const === true) {
      parts.push(
        `<circle cx="${fmtNum(x + 3)}" cy="${fmtNum(y + 3)}" r="7.5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>` +
          `<g transform="translate(${fmtNum(x - 2)},${fmtNum(y - 2)}) scale(0.42)" fill="none" stroke="#334155" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></g>`
      );
    }

    // Name caption below node box
    const nodeName = typeof data.name === "string" ? data.name.trim() : "";
    if (nodeName) {
      parts.push(
        `<text x="${cx}" y="${fmtNum(y + h + 15)}" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="#334155">${escapeXml(nodeName)}</text>`
      );
    }

    nodeElements.push(
      `<g${toBeDeleted ? ` opacity="0.35"` : ""}>${parts.join("")}</g>`
    );
  }

  // Final padded viewBox
  const vbX = fmtNum(minX - padding);
  const vbY = fmtNum(minY - padding);
  const vbW = Math.max(1, Math.ceil(maxX - minX + padding * 2));
  const vbH = Math.max(1, Math.ceil(maxY - minY + padding * 2));

  // Build <defs>
  const defsMarkers: string[] = [];
  for (const m of markerMap.values()) {
    if (m.kind === "resource") {
      defsMarkers.push(
        `<marker id="${m.id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">` +
          `<path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${escapeXml(m.color)}"/>` +
        `</marker>`
      );
    } else if (m.kind === "trigger") {
      defsMarkers.push(
        `<marker id="${m.id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">` +
          `<path d="M 1.5 1.5 L 8.5 5 L 1.5 8.5" fill="none" stroke="${escapeXml(m.color)}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` +
        `</marker>`
      );
    } else {
      defsMarkers.push(
        `<marker id="${m.id}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">` +
          `<path d="M 6 1.5 L 11 6 L 6 10.5 L 1 6 z" fill="${escapeXml(m.color)}"/>` +
        `</marker>`
      );
    }
  }

  const bgRect =
    background === "white"
      ? `<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="#ffffff"/>`
      : "";

  const svg = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${vbW}" height="${vbH}" viewBox="${vbX} ${vbY} ${vbW} ${vbH}">`,
    defsMarkers.length > 0 ? `<defs>${defsMarkers.join("")}</defs>` : "",
    bgRect,
    `<g id="edges">${edgeElements.join("")}</g>`,
    `<g id="nodes">${nodeElements.join("")}</g>`,
    edgeBadgeElements.length > 0 ? `<g id="edge-labels">${edgeBadgeElements.join("")}</g>` : "",
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    svg,
    width: vbW,
    height: vbH,
    nodeCount: exportedNodes.length,
    edgeCount: exportedEdges.length,
  };
}
