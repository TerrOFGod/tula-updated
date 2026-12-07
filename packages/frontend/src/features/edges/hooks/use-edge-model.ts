import { useMemo } from 'react';
import { EdgeProps } from '@xyflow/react';
import { PositionableEdgeData } from '../model/edge.types';
import { buildEdgePoints, buildEdgeSegments, getEdgeCenter, getEdgeStyle } from '../model/edge.model';
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';
import { useStore } from '@/state/store/store';

const EMPTY_HANDLERS: NonNullable<PositionableEdgeData['positionHandlers']> = [];

export const useEdgeModel = (props: EdgeProps, isActiveTransfer: boolean) => {
  const data = props.data as PositionableEdgeData | undefined;
  const type = data?.type ?? 'bezier';
  const handlers = data?.positionHandlers ?? EMPTY_HANDLERS;
  const edgeBlock = (data?.edgeBlock ?? EdgeBlock.Resource) as EdgeBlock;
  const edgeSubtype = (data?.edgeSubtype ?? EdgeSubtype.Default) as EdgeSubtype;
  const toBeDeleted = data?.toBeDeleted ?? false;

  const isBidirectional = useStore((s) => 
    s.edges.some((e) => e.source === props.target && e.target === props.source)
  );

  const simTraceFreq = useStore((s) => s.frequencies?.[props.id]);
  const isSimulating = useStore((s) => s.isSimulating);

  const points = useMemo(() => {
    let sx = props.sourceX;
    let sy = props.sourceY;
    let tx = props.targetX;
    let ty = props.targetY;

    if (isBidirectional && handlers.length === 0) {
      const dx = tx - sx;
      const dy = ty - sy;
      const len = Math.hypot(dx, dy);
      if (len > 0) {
        // Offset normal vector
        const nx = -dy / len;
        const ny = dx / len;
        const offset = 12; // 12px offset
        sx += nx * offset;
        sy += ny * offset;
        tx += nx * offset;
        ty += ny * offset;
      }
    }
    return buildEdgePoints(sx, sy, tx, ty, handlers);
  }, [props.sourceX, props.sourceY, props.targetX, props.targetY, handlers, isBidirectional]);

  const segments = useMemo(
    () => buildEdgeSegments(points, type, props.sourcePosition, props.targetPosition),
    [points, type, props.sourcePosition, props.targetPosition]
  );

  const center = useMemo(() => getEdgeCenter(points), [points]);

  const deadlocked = data?.deadlocked ?? false;
  const highlighted = data?.highlighted ?? false;

  const edgeStyle = useMemo(
    () => getEdgeStyle(edgeBlock, edgeSubtype, isActiveTransfer, toBeDeleted, props.style?.strokeWidth as number, deadlocked, highlighted, simTraceFreq, isSimulating),
    [edgeBlock, edgeSubtype, isActiveTransfer, toBeDeleted, props.style?.strokeWidth, deadlocked, highlighted, simTraceFreq, isSimulating]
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
