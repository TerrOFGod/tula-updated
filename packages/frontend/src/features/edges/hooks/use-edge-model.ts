import { useMemo } from 'react';
import { EdgeProps } from '@xyflow/react';
import { PositionableEdgeData } from '../model/edge.types';
import { buildEdgePoints, buildEdgeSegments, getEdgeCenter, getEdgeStyle } from '../model/edge.model';
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';

export const useEdgeModel = (props: EdgeProps, isActiveTransfer: boolean) => {
  const data = props.data as PositionableEdgeData | undefined;
  const type = data?.type ?? 'bezier';
  const handlers = data?.positionHandlers ?? [];
  const edgeBlock = (data?.edgeBlock ?? EdgeBlock.Resource) as EdgeBlock;
  const edgeSubtype = (data?.edgeSubtype ?? EdgeSubtype.Default) as EdgeSubtype;
  const toBeDeleted = data?.toBeDeleted ?? false;

  const points = useMemo(
    () => buildEdgePoints(props.sourceX, props.sourceY, props.targetX, props.targetY, handlers),
    [props.sourceX, props.sourceY, props.targetX, props.targetY, handlers]
  );

  const segments = useMemo(
    () => buildEdgeSegments(points, type, props.sourcePosition, props.targetPosition),
    [points, type, props.sourcePosition, props.targetPosition]
  );

  const center = useMemo(() => getEdgeCenter(points), [points]);

  const deadlocked = data?.deadlocked ?? false;
  const highlighted = data?.highlighted ?? false;

  const edgeStyle = useMemo(
    () => getEdgeStyle(edgeBlock, edgeSubtype, isActiveTransfer, toBeDeleted, props.style?.strokeWidth as number, deadlocked, highlighted),
    [edgeBlock, edgeSubtype, isActiveTransfer, toBeDeleted, props.style?.strokeWidth, deadlocked, highlighted]
  );

  return {
    id: props.id,
    source: props.source,
    target: props.target,
    handlers,
    type,
    edgeBlock,
    edgeSubtype,
    toBeDeleted,
    points,
    segments,
    center,
    edgeStyle,
    markerEnd: props.markerEnd,
    data,
  };
};
