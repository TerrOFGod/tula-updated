import { useMemo } from 'react';
import { Edge, EdgeProps } from '@xyflow/react';
import { PositionableEdgeData } from '../model/edge.types';
import {
  buildEdgePoints,
  buildEdgeSegments,
  computeParallelCurveOffset,
  getEdgeCenter,
  getEdgeStyle,
} from '../model/edge.model';
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';
import { useStore } from '@/state/store/store';

const EMPTY_HANDLERS: NonNullable<PositionableEdgeData['positionHandlers']> = [];

interface ParallelSlot {
  index: number;
  count: number;
}

const parallelIndexCache = new WeakMap<Edge[], Map<string, ParallelSlot>>();

function getParallelIndex(edges: Edge[]): Map<string, ParallelSlot> {
  let map = parallelIndexCache.get(edges);
  if (!map) {
    map = new Map();
    const groups = new Map<string, Edge[]>();
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e.source === e.target) continue;
      const key = e.source <= e.target ? `${e.source}\0${e.target}` : `${e.target}\0${e.source}`;
      let list = groups.get(key);
      if (!list) {
        list = [];
        groups.set(key, list);
      }
      list.push(e);
    }
    for (const list of groups.values()) {
      const count = list.length;
      for (let i = 0; i < count; i++) {
        map.set(list[i].id, { index: i, count });
      }
    }
    parallelIndexCache.set(edges, map);
  }
  return map;
}

export const useEdgeModel = (props: EdgeProps, isActiveTransfer: boolean) => {
  const data = props.data as PositionableEdgeData | undefined;
  const type = data?.type ?? 'bezier';
  const handlers = data?.positionHandlers ?? EMPTY_HANDLERS;
  const edgeBlock = (data?.edgeBlock ?? EdgeBlock.Resource) as EdgeBlock;
  const edgeSubtype = (data?.edgeSubtype ?? EdgeSubtype.Default) as EdgeSubtype;
  const toBeDeleted = data?.toBeDeleted ?? false;
  const isSelfLoop = props.source === props.target;

  // Packed primitive key avoids allocating new objects inside selector
  const parallelKey = useStore((s) => {
    const slot = getParallelIndex(s.edges).get(props.id);
    return slot && slot.count > 1 ? `${slot.index}:${slot.count}` : '0:1';
  });

  const simTraceFreq = useStore((s) => s.frequencies?.[props.id]);
  const isSimulating = useStore((s) => s.isSimulating);

  const parallelOffset = useMemo(() => {
    if (handlers.length > 0 || isSelfLoop || parallelKey === '0:1') return 0;
    const sep = parallelKey.indexOf(':');
    const idx = Number(parallelKey.slice(0, sep));
    const count = Number(parallelKey.slice(sep + 1));
    return computeParallelCurveOffset(props.source, props.target, idx, count);
  }, [parallelKey, handlers.length, isSelfLoop, props.source, props.target]);

  const points = useMemo(
    () => buildEdgePoints(props.sourceX, props.sourceY, props.targetX, props.targetY, handlers),
    [props.sourceX, props.sourceY, props.targetX, props.targetY, handlers]
  );

  const segments = useMemo(
    () =>
      buildEdgeSegments(
        points,
        type,
        props.sourcePosition,
        props.targetPosition,
        parallelOffset,
        isSelfLoop
      ),
    [points, type, props.sourcePosition, props.targetPosition, parallelOffset, isSelfLoop]
  );

  const center = useMemo(
    () => getEdgeCenter(points, parallelOffset, isSelfLoop),
    [points, parallelOffset, isSelfLoop]
  );

  const deadlocked = data?.deadlocked ?? false;
  const highlighted = data?.highlighted ?? false;
  const styleStroke = typeof props.style?.stroke === 'string' && props.style.stroke !== '#000' && props.style.stroke !== '#475569'
    ? props.style.stroke
    : undefined;
  const styleOpacity = typeof props.style?.opacity === 'number' ? props.style.opacity : undefined;
  const styleStrokeWidth = typeof props.style?.strokeWidth === 'number' ? props.style.strokeWidth : undefined;

  const edgeStyle = useMemo(
    () =>
      getEdgeStyle(
        edgeBlock,
        edgeSubtype,
        isActiveTransfer,
        toBeDeleted,
        2,
        deadlocked,
        highlighted,
        simTraceFreq,
        isSimulating,
        Boolean(props.selected),
        styleStroke || styleOpacity !== undefined || styleStrokeWidth !== undefined
          ? { stroke: styleStroke, opacity: styleOpacity, strokeWidth: styleStrokeWidth }
          : undefined
      ),
    [
      edgeBlock,
      edgeSubtype,
      isActiveTransfer,
      toBeDeleted,
      deadlocked,
      highlighted,
      simTraceFreq,
      isSimulating,
      props.selected,
      styleStroke,
      styleOpacity,
      styleStrokeWidth,
    ]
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
