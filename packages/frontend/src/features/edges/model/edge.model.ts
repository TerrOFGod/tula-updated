import {
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  EdgeProps,
} from '@xyflow/react';
import { PositionHandler, EdgePathType,  } from './edge.types';
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';

export const buildEdgePoints = (
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  handlers: PositionHandler[]
): [number, number][] => {
  const points: [number, number][] = [[sourceX, sourceY]];
  handlers.forEach((h) => points.push([h.x, h.y]));
  points.push([targetX, targetY]);
  return points;
};

export const buildEdgeSegments = (
  points: [number, number][],
  type: EdgePathType,
  sourcePosition: EdgeProps['sourcePosition'],
  targetPosition: EdgeProps['targetPosition']
): string[] => {
  const getPath =
    type === 'straight'
      ? getStraightPath
      : type === 'smoothstep'
      ? getSmoothStepPath
      : getBezierPath;

  const segments: string[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [path] = getPath({
      sourceX: points[i][0],
      sourceY: points[i][1],
      sourcePosition,
      targetX: points[i + 1][0],
      targetY: points[i + 1][1],
      targetPosition,
    });
    segments.push(path);
  }
  return segments;
};

export const getEdgeCenter = (points: [number, number][], offset = 30): { x: number; y: number } => {
  if (points.length < 2) return { x: 0, y: 0 };

  const dists: number[] = [0];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    total += Math.hypot(dx, dy);
    dists.push(total);
  }

  const half = total / 2;
  let idx = 0;
  while (idx < dists.length - 1 && dists[idx + 1] < half) idx++;

  const t = (half - dists[idx]) / (dists[idx + 1] - dists[idx]);
  const p1 = points[idx];
  const p2 = points[idx + 1];

  const midX = p1[0] + (p2[0] - p1[0]) * t;
  const midY = p1[1] + (p2[1] - p1[1]) * t;

  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-5) return { x: p1[0], y: p1[1] - 60 };

  return {
    x: midX + (-dy / len) * offset,
    y: midY + (dx / len) * offset,
  };
};

export const getEdgeStyle = (
  edgeBlock: EdgeBlock,
  edgeSubtype: EdgeSubtype,
  isActive: boolean,
  toBeDeleted: boolean,
  baseStrokeWidth = 2,
  deadlocked = false,
  highlighted = false,
  simTraceFreq?: number,
  isSimulating = false
): React.CSSProperties => {
  let strokeColor = '#94a3b8'; // Slate 400
  if (edgeSubtype === EdgeSubtype.Probabilistic) strokeColor = '#f43f5e'; // Rose 500
  else if (edgeSubtype === EdgeSubtype.Conditional) strokeColor = '#06b6d4'; // Cyan 500
  else if (edgeSubtype === EdgeSubtype.Modifier) strokeColor = '#f59e0b'; // Amber 500

  let finalStrokeColor = isActive ? '#3b82f6' : strokeColor;
  let finalStrokeWidth = isActive ? 4 : baseStrokeWidth;

  if (simTraceFreq !== undefined && !isSimulating) {
    const hue = 140;
    // Base lightness 80% (visible light green) to 35% (deep green)
    const lightness = 80 - (simTraceFreq * 45);
    finalStrokeColor = `hsl(${hue}, 80%, ${lightness}%)`;
    // Dominant route (freq ~ 1.0) gets a very thick stroke line (e.g. up to 10px)
    finalStrokeWidth = Math.max(finalStrokeWidth, 2 + (simTraceFreq * 8));
  }

  if (deadlocked) {
    finalStrokeColor = '#ef4444'; // Red 500
    finalStrokeWidth = 4;
  } else if (highlighted) {
    finalStrokeColor = '#3b82f6'; // Blue 500
    finalStrokeWidth = 4;
  }

  return {
    stroke: finalStrokeColor,
    strokeWidth: finalStrokeWidth,
    strokeDasharray: edgeBlock === EdgeBlock.Trigger ? '5,5' : 'none',
    opacity: toBeDeleted ? 0.3 : 1,
    transition: 'stroke 0.2s, stroke-width 0.2s',
    ...(edgeSubtype === EdgeSubtype.Modifier ? { strokeDasharray: '3,3' } : {}),
  };
};

export const getEdgeCenterFromProps = (props: EdgeProps, handlers: PositionHandler[]) => {
  const points = buildEdgePoints(
    props.sourceX,
    props.sourceY,
    props.targetX,
    props.targetY,
    handlers
  );
  return getEdgeCenter(points);
};

/**
 * Резервный вариант: возвращает точку на ломаной (points) по прогрессу (0–1)
 */
export const getPointAlongPoints = (
  progress: number,
  points: [number, number][]
): { x: number; y: number } => {
  if (!points.length) return { x: 0, y: 0 };
  if (points.length === 1 || progress <= 0) return { x: points[0][0], y: points[0][1] };
  if (progress >= 1) return { x: points[points.length - 1][0], y: points[points.length - 1][1] };

  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    total += Math.hypot(dx, dy);
    lengths.push(total);
  }
  const target = progress * total;
  let i = 0;
  while (i < lengths.length && lengths[i] < target) i++;
  if (i >= lengths.length) i = lengths.length - 1;

  const prevLen = i === 0 ? 0 : lengths[i - 1];
  const segLen = lengths[i] - prevLen;
  const t = segLen === 0 ? 0 : (target - prevLen) / segLen;

  const p1 = points[i];
  const p2 = points[i + 1] || points[i];
  return {
    x: p1[0] + (p2[0] - p1[0]) * t,
    y: p1[1] + (p2[1] - p1[1]) * t,
  };
};
