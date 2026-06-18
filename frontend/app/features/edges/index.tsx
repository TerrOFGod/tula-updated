import { FC, useRef, useCallback, useMemo } from "react";
import { EdgeProps } from "@xyflow/react";
import { usePositionableEdge } from "./hooks/use-positionable-edge";
import { EdgeView } from "./components/edge-view";
import { EdgeControls } from "./components/edge-controls";
import { EdgeUI } from "./components/edge-ui";
import { getPointAlongPoints } from "./model/edge.model"; // резервный вариант

export const PositionableEdge: FC<EdgeProps> = (props) => {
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

  const setPathRef = useCallback((el: SVGPathElement | null, index: number) => {
    pathRefs.current[index] = el;
  }, []);

  // Функция получения точки по прогрессу (0..1) вдоль реального SVG-пути
  const getPointAtProgress = useCallback(
    (progress: number) => {
      const paths = pathRefs.current.filter((p): p is SVGPathElement => p !== null);
      if (paths.length > 0) {
        try {
          const lengths = paths.map((p) => p.getTotalLength());
          const totalLength = lengths.reduce((sum, l) => sum + l, 0);
          const targetLength = progress * totalLength;

          let accumulatedLength = 0;
          for (let i = 0; i < paths.length; i++) {
            const path = paths[i];
            const len = lengths[i];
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
    [model.points]
  );

  // Стиль с подсветкой активности
  const edgeStyle = useMemo(
    () => ({
      ...model.edgeStyle,
      stroke: animation.isActive ? "#3b82f6" : model.edgeStyle.stroke,
      strokeWidth: animation.isActive ? 4 : model.edgeStyle.strokeWidth,
    }),
    [model.edgeStyle, animation.isActive]
  );

  return (
    <>
      <EdgeView
        segments={model.segments}
        edgeStyle={edgeStyle}
        markerEnd={model.markerEnd}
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
        particles={animation.particles}
        edgeId={props.id}
        strokeColor={edgeStyle.stroke as string}
        getPointAtProgress={getPointAtProgress}
        sourceNodeId={props.source}
      />
    </>
  );
};

export default PositionableEdge;

export const edgeTypes = {
  "positionable-edge": PositionableEdge,
};