import { FC, useRef, useCallback, useMemo, memo } from "react";
import { EdgeProps } from "@xyflow/react";
import { usePositionableEdge } from "./hooks/use-positionable-edge";
import { EdgeView } from "./components/edge-view";
import { EdgeControls } from "./components/edge-controls";
import { EdgeUI } from "./components/edge-ui";
import { getPointAlongPoints } from "./model/edge.model"; // резервный вариант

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

  // ----- SVG-пути сегментов ребра -----
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const cachedPathLengthsRef = useRef<{ segments: unknown; lengths: number[]; total: number } | null>(null);

  const setPathRef = useCallback((el: SVGPathElement | null, index: number) => {
    pathRefs.current[index] = el;
    cachedPathLengthsRef.current = null;
  }, []);

  // Функция получения точки по прогрессу (0..1) вдоль реального SVG-пути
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
      // Запасной вариант – по ломаной (если путь ещё не отрендерился)
      return getPointAlongPoints(progress, model.points);
    },
    [model.points, model.segments]
  );

  // Стиль с подсветкой активности
  const edgeStyle = useMemo(
    () => {
      const isMissed = animation.isActive && animation.isMissedOnly;
      const isActive = animation.isActive && !animation.isMissedOnly;
      
      return {
        ...model.edgeStyle,
        stroke: isMissed ? "#ff4444" : isActive ? "#3b82f6" : model.edgeStyle.stroke,
        strokeWidth: animation.isActive ? 4 : model.edgeStyle.strokeWidth,
        animation: isMissed ? "edge-pulse 1s ease-in-out" : "none",
      };
    },
    [model.edgeStyle, animation.isActive, animation.isMissedOnly]
  );

  const markerId = useMemo(() => `arrow-${props.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`, [props.id]);
  const visibleParticles = useMemo(
    () => animation.particles.filter((p) => !p.missed),
    [animation.particles]
  );

  return (
    <>
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 20 20"
          refX="20"
          refY="10"
          markerWidth="12"
          markerHeight="12"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path
            d="M0,0 L20,10 L0,20 z"
            fill={edgeStyle.stroke as string}
          />
        </marker>
      </defs>
      <EdgeView
        segments={model.segments}
        edgeStyle={edgeStyle}
        markerEnd={`url(#${markerId})`}
        onSegmentClick={handlers.addHandler}
        onContextMenu={menu.open}
        setPathRef={setPathRef}
      />
      <EdgeControls
        edgeId={props.id}
        handlers={model.handlers}
        stroke={edgeStyle.stroke as string}
        strokeWidth={edgeStyle.strokeWidth as number}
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
        onCloseMenu={menu.close}
        center={model.center}
        edgeSubtype={model.edgeSubtype}
        edgeData={model.data || {}}
        onUpdateEdgeData={handlers.updateEdgeData}
        particles={visibleParticles}
        edgeId={props.id}
        strokeColor={edgeStyle.stroke as string}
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

  const prevData = prevProps.data;
  const nextData = nextProps.data;
  if (prevData === nextData) return true;
  if (!prevData || !nextData) return false;

  const keys = new Set([...Object.keys(prevData), ...Object.keys(nextData)]);
  for (const key of keys) {
    if (prevData[key] !== nextData[key]) return false;
  }
  return true;
});

export const edgeTypes = {
  "positionable-edge": PositionableEdge,
};