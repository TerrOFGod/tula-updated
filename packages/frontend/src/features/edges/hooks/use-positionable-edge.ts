import { useCallback, useRef } from "react";
import { EdgeProps, useReactFlow } from "@xyflow/react";
import { useEdgeModel } from "./use-edge-model";
import { useEdgeHandlers } from "./use-edge-handlers";
import { useEdgeMenu } from "./use-edge-menu";
import { useEdgeAnimation } from "../hooks/use-edge-animation";
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';
import { EdgePathType } from "../model/edge.types";

import { snapWaypointToNeighbors } from "../model/edge.model";

export const usePositionableEdge = (props: EdgeProps) => {
  const animation = useEdgeAnimation(props.id, 1000);
  const model = useEdgeModel(props, animation.isActive);
  const pointsRef = useRef(model.points);
  pointsRef.current = model.points;
  const scopeKey = typeof props.data?.scopeKey === "string" ? props.data.scopeKey : undefined;
  const handlers = useEdgeHandlers(props.id, scopeKey);
  const menu = useEdgeMenu();
  const { screenToFlowPosition } = useReactFlow();

  const handleDragStart = useCallback(
    (_edgeId: string, index: number) => {
      handlers.setHandlerActive(index, 1);
    },
    [handlers.setHandlerActive]
  );

  const handleDragMove = useCallback(
    (_edgeId: string, index: number, clientX: number, clientY: number, shiftKey?: boolean) => {
      const rawPosition = screenToFlowPosition({ x: clientX, y: clientY });
      const position = shiftKey
        ? snapWaypointToNeighbors(rawPosition, pointsRef.current, index)
        : rawPosition;
      handlers.updateHandlerPosition(index, position);
    },
    [screenToFlowPosition, handlers.updateHandlerPosition]
  );

  const handleDragEnd = useCallback(() => {
    handlers.deactivateAllHandlers();
  }, [handlers.deactivateAllHandlers]);

  const handleDeleteHandler = useCallback(
    (_edgeId: string, index: number) => {
      handlers.removeHandler(index);
    },
    [handlers.removeHandler]
  );

  const handleSelectType = useCallback(
    (block: EdgeBlock, subtype: EdgeSubtype) => {
      handlers.updateEdgeData({ edgeBlock: block, edgeSubtype: subtype });
    },
    [handlers.updateEdgeData]
  );

  const handleChangePath = useCallback(
    (type: EdgePathType) => {
      handlers.updateEdgeData({ type });
    },
    [handlers.updateEdgeData]
  );

  return {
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
  };
};
