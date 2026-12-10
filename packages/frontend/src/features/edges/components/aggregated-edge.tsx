"use client";

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EdgeLabelRenderer, EdgeProps, useReactFlow } from "@xyflow/react";
import { Check, Eye, Plus, RotateCcw } from "lucide-react";
import { EdgeChannelKind, ScopedEdgePathType } from "@tula/shared-types";
import { useStore } from "@/state/store/store";
import { cn } from "@/shared/utils";
import { EdgeView } from "./edge-view";
import { EdgeControls } from "./edge-controls";
import {
  buildEdgePoints,
  buildEdgeSegments,
  findNearestSegmentIndex,
  getEdgeCenter,
  snapWaypointToNeighbors,
} from "../model/edge.model";
import { PositionHandler } from "../model/edge.types";

const CHANNEL_STYLE: Record<
  EdgeChannelKind,
  { stroke: string; strokeDasharray?: string; strokeWidth: number; opacity?: number; badgeClass: string }
> = {
  resource: {
    stroke: "#2563eb",
    strokeWidth: 2.25,
    badgeClass: "bg-blue-50/95 text-blue-700 border-blue-200 hover:bg-blue-100",
  },
  trigger: {
    stroke: "#0891b2",
    strokeDasharray: "6 3",
    strokeWidth: 2.25,
    badgeClass: "bg-cyan-50/95 text-cyan-700 border-cyan-200 hover:bg-cyan-100",
  },
  modifier: {
    stroke: "#7c3aed",
    strokeDasharray: "2 4",
    strokeWidth: 2,
    badgeClass: "bg-violet-50/95 text-violet-700 border-violet-200 hover:bg-violet-100",
  },
  probabilistic: {
    stroke: "#d97706",
    strokeWidth: 2.25,
    badgeClass: "bg-amber-50/95 text-amber-700 border-amber-200 hover:bg-amber-100",
  },
  implicit_condition: {
    stroke: "#9333ea",
    strokeDasharray: "4 4",
    strokeWidth: 1.75,
    opacity: 0.78,
    badgeClass: "bg-purple-50/95 text-purple-700 border-purple-200 hover:bg-purple-100",
  },
};

const PATH_STYLE_OPTIONS: Array<{ type: ScopedEdgePathType; label: string }> = [
  { type: "bezier", label: "Кривая (Bezier)" },
  { type: "smoothstep", label: "Ломаная (SmoothStep)" },
  { type: "straight", label: "Прямая (Straight)" },
];

const noopSetPathRef = (_el: SVGPathElement | null, _index: number) => {};
const noopDragStart = (_edgeId: string, _index: number) => {};
const noopDragEnd = (_edgeId: string) => {};

export const AggregatedEdge = memo<EdgeProps>((props) => {
  const {
    id,
    source,
    target,
    sourceHandleId,
    targetHandleId,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    selected,
  } = props;

  const { screenToFlowPosition } = useReactFlow();

  const channelKind = (data?.channelKind as EdgeChannelKind) ?? "resource";
  const label = String(data?.label ?? "");
  const count = Number(data?.count ?? 1);
  const scopeKey = String(data?.scopeKey ?? "overview");
  const pathType = (data?.pathType as ScopedEdgePathType) ?? "bezier";
  const parallelIndex = Number(data?.parallelIndex ?? 0);
  const parallelCount = Number(data?.parallelCount ?? 1);

  const rawWaypoints = Array.isArray(data?.waypoints)
    ? (data.waypoints as Array<{ x: number; y: number }>)
    : [];

  const handlers = useMemo<PositionHandler[]>(
    () => rawWaypoints.map((p) => ({ x: p.x, y: p.y, active: -1 })),
    [rawWaypoints]
  );

  const selectedAggregatedEdgeId = useStore((s) => s.selectedAggregatedEdgeId);
  const setSelectedAggregatedEdgeId = useStore((s) => s.setSelectedAggregatedEdgeId);
  const hoveredPin = useStore((s) => s.hoveredPin);
  const addScopedEdgeWaypoint = useStore((s) => s.addScopedEdgeWaypoint);
  const updateScopedEdgeWaypoint = useStore((s) => s.updateScopedEdgeWaypoint);
  const removeScopedEdgeWaypoint = useStore((s) => s.removeScopedEdgeWaypoint);
  const setScopedEdgePathType = useStore((s) => s.setScopedEdgePathType);
  const resetScopedEdgeWaypoints = useStore((s) => s.resetScopedEdgeWaypoints);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, { capture: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, { capture: true });
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isSelfLoop = source === target;
  const parallelOffset = useMemo(() => {
    if (handlers.length > 0 || isSelfLoop || parallelCount <= 1) return 0;
    const sign = source <= target ? 1 : -1;
    return (parallelIndex - (parallelCount - 1) / 2) * 26 * sign;
  }, [handlers.length, isSelfLoop, parallelCount, parallelIndex, source, target]);

  const points = useMemo(
    () => buildEdgePoints(sourceX, sourceY, targetX, targetY, handlers),
    [sourceX, sourceY, targetX, targetY, handlers]
  );
  const pointsRef = useRef(points);
  pointsRef.current = points;

  const segments = useMemo(
    () =>
      buildEdgeSegments(
        points,
        pathType,
        sourcePosition,
        targetPosition,
        parallelOffset,
        isSelfLoop
      ),
    [points, pathType, sourcePosition, targetPosition, parallelOffset, isSelfLoop]
  );

  const center = useMemo(
    () => getEdgeCenter(points, parallelOffset, isSelfLoop),
    [points, parallelOffset, isSelfLoop]
  );

  const cfg = CHANNEL_STYLE[channelKind] ?? CHANNEL_STYLE.resource;
  const isInspecting = selectedAggregatedEdgeId === id || selected;
  const isPinMatched =
    Boolean(hoveredPin) &&
    ((source === hoveredPin!.nodeId && sourceHandleId === hoveredPin!.handleId) ||
      (target === hoveredPin!.nodeId && targetHandleId === hoveredPin!.handleId));
  const isDimmedByHover = Boolean(hoveredPin) && !isPinMatched && !isInspecting;

  const effectiveOpacity = isDimmedByHover ? 0.16 : isPinMatched || isInspecting ? 1 : cfg.opacity ?? 0.9;
  const effectiveWidth = isPinMatched || isInspecting ? cfg.strokeWidth + 1.5 : cfg.strokeWidth;
  const showFullLabel = isPinMatched || isInspecting || count > 1;

  const edgeStyle = useMemo<React.CSSProperties>(
    () => ({
      stroke: cfg.stroke,
      strokeWidth: effectiveWidth,
      strokeDasharray: cfg.strokeDasharray,
      opacity: effectiveOpacity,
      transition: "opacity 150ms ease, stroke-width 150ms ease",
    }),
    [cfg.stroke, cfg.strokeDasharray, effectiveWidth, effectiveOpacity]
  );

  const markerId = useMemo(
    () => `agg-arrow-${id.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
    [id]
  );

  const handleSegmentDoubleClick = useCallback(
    (event: React.MouseEvent, segmentIndex: number) => {
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addScopedEdgeWaypoint(scopeKey, id, segmentIndex, pos);
    },
    [screenToFlowPosition, addScopedEdgeWaypoint, scopeKey, id]
  );

  const handleDragMove = useCallback(
    (_edgeId: string, index: number, clientX: number, clientY: number, shiftKey?: boolean) => {
      const rawPos = screenToFlowPosition({ x: clientX, y: clientY });
      const finalPos = shiftKey ? snapWaypointToNeighbors(rawPos, pointsRef.current, index) : rawPos;
      updateScopedEdgeWaypoint(scopeKey, id, index, finalPos);
    },
    [screenToFlowPosition, updateScopedEdgeWaypoint, scopeKey, id]
  );

  const handleDeleteHandler = useCallback(
    (_edgeId: string, index: number) => {
      removeScopedEdgeWaypoint(scopeKey, id, index);
    },
    [removeScopedEdgeWaypoint, scopeKey, id]
  );

  const handleContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setMenuPos({ x: event.clientX, y: event.clientY });
    setMenuOpen(true);
  }, []);

  return (
    <>
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 16 16"
          refX="14"
          refY="8"
          markerWidth="9"
          markerHeight="9"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          {channelKind === "trigger" ? (
            <path
              d="M2,2 L14,8 L2,14"
              fill="none"
              stroke={cfg.stroke}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <path d="M1,2 L15,8 L1,14 z" fill={cfg.stroke} />
          )}
        </marker>
      </defs>

      <EdgeView
        segments={segments}
        edgeStyle={edgeStyle}
        markerEnd={`url(#${markerId})`}
        onSegmentDoubleClick={handleSegmentDoubleClick}
        onContextMenu={handleContextMenu}
        setPathRef={noopSetPathRef}
      />

      <EdgeControls
        edgeId={id}
        handlers={handlers}
        stroke={cfg.stroke}
        selected={Boolean(isInspecting || isPinMatched)}
        onDragStart={noopDragStart}
        onDragMove={handleDragMove}
        onDragEnd={noopDragEnd}
        onDeleteHandler={handleDeleteHandler}
      />

      {(label || count > 1) && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${center.x}px,${center.y}px)`,
              pointerEvents: "all",
              opacity: isDimmedByHover ? 0.2 : 1,
              transition: "opacity 150ms ease",
            }}
            className="nodrag nopan"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedAggregatedEdgeId(selectedAggregatedEdgeId === id ? null : id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
                const idx = findNearestSegmentIndex(pos, points);
                addScopedEdgeWaypoint(scopeKey, id, idx, pos);
              }}
              onContextMenu={handleContextMenu}
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-medium shadow-xs transition-all cursor-pointer",
                cfg.badgeClass,
                (isInspecting || isPinMatched) && "ring-2 ring-indigo-400 shadow-sm"
              )}
              title={
                label
                  ? `${label} (двойной клик по линии добавит точку изгиба, ПКМ — меню)`
                  : "Показать исходные рёбра"
              }
            >
              {showFullLabel ? label : `×${count}`}
            </button>
          </div>
        </EdgeLabelRenderer>
      )}

      {menuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            className="nopan z-[10000] min-w-[220px] rounded-xl border border-slate-200 bg-white/95 p-1.5 text-xs font-medium text-slate-700 shadow-xl backdrop-blur-md"
            style={{ position: "fixed", left: menuPos.x, top: menuPos.y }}
          >
            <button
              type="button"
              onClick={() => {
                const pos = screenToFlowPosition(menuPos);
                const idx = findNearestSegmentIndex(pos, points);
                addScopedEdgeWaypoint(scopeKey, id, idx, pos);
                setMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-indigo-600" />
              <span>Добавить точку изгиба здесь</span>
            </button>

            <div className="my-1 h-px bg-slate-100" />
            <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Стиль провода
            </div>
            {PATH_STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => {
                  setScopedEdgePathType(scopeKey, id, opt.type);
                  setMenuOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer",
                  pathType === opt.type && "bg-indigo-50/70 text-indigo-700 font-semibold"
                )}
              >
                <span>{opt.label}</span>
                {pathType === opt.type && <Check className="h-3.5 w-3.5 text-indigo-600" />}
              </button>
            ))}

            {handlers.length > 0 && (
              <>
                <div className="my-1 h-px bg-slate-100" />
                <button
                  type="button"
                  onClick={() => {
                    resetScopedEdgeWaypoints(scopeKey, id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-amber-700 hover:bg-amber-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Сбросить точки изгиба</span>
                </button>
              </>
            )}

            <div className="my-1 h-px bg-slate-100" />
            <button
              type="button"
              onClick={() => {
                setSelectedAggregatedEdgeId(id);
                setMenuOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-100 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-slate-500" />
              <span>Показать исходные рёбра</span>
            </button>
          </div>,
          document.body
        )}
    </>
  );
});

AggregatedEdge.displayName = "AggregatedEdge";
