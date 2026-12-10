import { useRef, useCallback, useMemo, memo } from "react";
import { EdgeProps } from "@xyflow/react";
import { EdgeBlock, EdgeSubtype } from "@tula/shared-types";
import { usePositionableEdge } from "./hooks/use-positionable-edge";
import { EdgeView } from "./components/edge-view";
import { EdgeControls } from "./components/edge-controls";
import { EdgeUI } from "./components/edge-ui";
import { AggregatedEdge } from "./components/aggregated-edge";
import { getPointAlongPoints } from "./model/edge.model";

const EMPTY_EDGE_DATA = {};

export const PositionableEdge = memo<EdgeProps>((props) => {
  const {
    model,
    handlers,
    menu,
    animation,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleDeleteHandler,
    handleSelectType,
    handleChangePath,
  } = usePositionableEdge(props);

  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const cachedPathLengthsRef = useRef<{ segments: unknown; lengths: number[]; total: number } | null>(null);

  const setPathRef = useCallback((el: SVGPathElement | null, index: number) => {
    if (pathRefs.current[index] === el) return;
    pathRefs.current[index] = el;
    cachedPathLengthsRef.current = null;
  }, []);

  const getPointAtProgress = useCallback(
    (progress: number) => {
      const paths = pathRefs.current.filter((p): p is SVGPathElement => p !== null);
      if (paths.length > 0) {
        try {
          let cached = cachedPathLengthsRef.current;
          if (!cached || cached.segments !== model.segments || cached.lengths.length !== paths.length) {
            const lengths = new Array<number>(paths.length);
            let total = 0;
            for (let i = 0; i < paths.length; i++) {
              const len = paths[i].getTotalLength();
              lengths[i] = len;
              total += len;
            }
            cached = { segments: model.segments, lengths, total };
            cachedPathLengthsRef.current = cached;
          }
          const targetLength = progress * cached.total;

          let accumulatedLength = 0;
          for (let i = 0; i < paths.length; i++) {
            const path = paths[i];
            const len = cached.lengths[i];
            if (accumulatedLength + len >= targetLength || i === paths.length - 1) {
              const segmentProgress = len > 0 ? (targetLength - accumulatedLength) / len : 0;
              const pt = path.getPointAtLength(segmentProgress * len);
              return { x: pt.x, y: pt.y };
            }
            accumulatedLength += len;
          }
        } catch (err) {
          console.warn("Failed to get point at length on SVG path", err);
        }
      }
      return getPointAlongPoints(progress, model.points);
    },
    [model.points, model.segments]
  );

  const edgeStyle = useMemo(() => {
    const isMissed = animation.isActive && animation.isMissedOnly;
    const isActive = animation.isActive && !animation.isMissedOnly;

    return {
      ...model.edgeStyle,
      stroke: isMissed ? "#e11d48" : isActive ? "#4f46e5" : model.edgeStyle.stroke,
      strokeWidth: animation.isActive ? 3.5 : model.edgeStyle.strokeWidth,
      animation: isMissed ? "edge-pulse 1s ease-in-out" : "none",
    };
  }, [model.edgeStyle, animation.isActive, animation.isMissedOnly]);

  const markerId = useMemo(() => `arrow-${props.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`, [props.id]);
  const strokeColor = String(edgeStyle.stroke);
  const isTriggerMarker = model.edgeBlock === EdgeBlock.Trigger;
  const isModifierMarker = model.edgeSubtype === EdgeSubtype.Modifier;

  return (
    <>
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 16 16"
          refX={isModifierMarker ? "14" : "15"}
          refY="8"
          markerWidth="10"
          markerHeight="10"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          {isModifierMarker ? (
            <path d="M1,8 L8,2 L15,8 L8,14 z" fill="#ffffff" stroke={strokeColor} strokeWidth="2" />
          ) : isTriggerMarker ? (
            <path
              d="M2,2 L14,8 L2,14"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <path d="M0,1 L16,8 L0,15 z" fill={strokeColor} />
          )}
        </marker>
      </defs>
      <EdgeView
        segments={model.segments}
        edgeStyle={edgeStyle}
        markerEnd={`url(#${markerId})`}
        onSegmentDoubleClick={handlers.addHandler}
        onContextMenu={menu.open}
        setPathRef={setPathRef}
      />
      <EdgeControls
        edgeId={props.id}
        handlers={model.handlers}
        stroke={strokeColor}
        selected={Boolean(props.selected)}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onDeleteHandler={handleDeleteHandler}
      />
      <EdgeUI
        isMenuOpen={menu.isOpen}
        menuPosition={menu.position}
        menuRef={menu.menuRef}
        onSelectType={handleSelectType}
        onChangePath={handleChangePath}
        hasHandlers={model.handlers.length > 0}
        onResetHandlers={handlers.resetHandlers}
        onDeleteEdge={handlers.deleteEdge}
        onCloseMenu={menu.close}
        center={model.center}
        edgeSubtype={model.edgeSubtype}
        edgeData={model.data || EMPTY_EDGE_DATA}
        onUpdateEdgeData={handlers.updateEdgeData}
        edgeId={props.id}
        strokeColor={strokeColor}
        getPointAtProgress={getPointAtProgress}
        sourceNodeId={props.source}
      />
    </>
  );
}, (prevProps, nextProps) => {
  if (prevProps.id !== nextProps.id) return false;
  if (prevProps.source !== nextProps.source) return false;
  if (prevProps.target !== nextProps.target) return false;
  if (prevProps.selected !== nextProps.selected) return false;
  if (prevProps.animated !== nextProps.animated) return false;
  if (prevProps.sourceHandleId !== nextProps.sourceHandleId) return false;
  if (prevProps.targetHandleId !== nextProps.targetHandleId) return false;
  if (prevProps.sourceX !== nextProps.sourceX) return false;
  if (prevProps.sourceY !== nextProps.sourceY) return false;
  if (prevProps.targetX !== nextProps.targetX) return false;
  if (prevProps.targetY !== nextProps.targetY) return false;

  const prevStyle = prevProps.style;
  const nextStyle = nextProps.style;
  if (prevStyle !== nextStyle) {
    if (
      prevStyle?.stroke !== nextStyle?.stroke ||
      prevStyle?.strokeWidth !== nextStyle?.strokeWidth ||
      prevStyle?.opacity !== nextStyle?.opacity
    ) {
      return false;
    }
  }

  const prevData = prevProps.data;
  const nextData = nextProps.data;
  if (prevData === nextData) return true;
  if (!prevData || !nextData) return false;

  const prevKeys = Object.keys(prevData);
  const nextKeys = Object.keys(nextData);
  if (prevKeys.length !== nextKeys.length) return false;
  for (let i = 0; i < prevKeys.length; i++) {
    const key = prevKeys[i];
    if (!Object.prototype.hasOwnProperty.call(nextData, key)) return false;
    if (prevData[key] !== nextData[key]) return false;
  }
  return true;
});

export const edgeTypes = {
  "positionable-edge": PositionableEdge,
  "aggregated-edge": AggregatedEdge,
};
