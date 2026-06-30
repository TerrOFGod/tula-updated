import { EdgeProps } from "@xyflow/react";
import { useEdgeModel } from "./use-edge-model";
import { useEdgeHandlers } from "./use-edge-handlers";
import { useEdgeMenu } from "./use-edge-menu";
import { useEdgeAnimation } from "../hooks/use-edge-animation";
import { useReactFlow } from "@xyflow/react";
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';
import { EdgePathType } from "../model/edge.types";

export const usePositionableEdge = (props: EdgeProps) => {
  const animation = useEdgeAnimation(
    props.id,
    1000
  );
  const model = useEdgeModel(props, animation.isActive);
  const handlers = useEdgeHandlers(props.id);
  const menu = useEdgeMenu();

  
  const { screenToFlowPosition } = useReactFlow();

  const handleDragStart = (edgeId: string, index: number) => {
    handlers.setHandlerActive(index, Number(edgeId));
  };

  const handleDragMove = (edgeId: string, index: number, clientX: number, clientY: number) => {
    const position = screenToFlowPosition({ x: clientX, y: clientY });
    handlers.updateHandlerPosition(index, position);
  };

  const handleDragEnd = () => {
    handlers.deactivateAllHandlers();
  };

  const handleDeleteHandler = (edgeId: string, index: number) => {
    handlers.removeHandler(index);
  };

  const handleSelectType = (block: EdgeBlock, subtype: EdgeSubtype) => {
    handlers.updateEdgeData({ edgeBlock: block, edgeSubtype: subtype });
  };

  const handleChangePath = (type: EdgePathType) => {
    handlers.updateEdgeData({ type });
  };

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
