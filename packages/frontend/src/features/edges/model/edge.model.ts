import {
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  EdgeProps,
  Position,
} from '@xyflow/react';
import { PositionHandler, EdgePathType } from './edge.types';
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';

export function snapWaypointToNeighbors(
  point: { x: number; y: number },
  points: [number, number][],
  handlerIndex: number
): { x: number; y: number } {
  const prev = points[handlerIndex];
  const next = points[handlerIndex + 2];
  if (!prev && !next) return point;

  const candidates: Array<{ x: number; y: number; dist: number }> = [];
  if (prev) {
    candidates.push({ x: point.x, y: prev[1], dist: Math.abs(point.y - prev[1]) });
    candidates.push({ x: prev[0], y: point.y, dist: Math.abs(point.x - prev[0]) });
  }
  if (next) {
    candidates.push({ x: point.x, y: next[1], dist: Math.abs(point.y - next[1]) });
    candidates.push({ x: next[0], y: point.y, dist: Math.abs(point.x - next[0]) });
  }
  candidates.sort((a, b) => a.dist - b.dist);
  return { x: candidates[0].x, y: candidates[0].y };
}

export function findNearestSegmentIndex(
  point: { x: number; y: number },
  points: [number, number][]
): number {
  if (points.length <= 2) return 0;
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    const t =
      lenSq > 1e-6
        ? Math.max(0, Math.min(1, ((point.x - ax) * abx + (point.y - ay) * aby) / lenSq))
        : 0;
    const projX = ax + t * abx;
    const projY = ay + t * aby;
    const d = Math.hypot(point.x - projX, point.y - projY);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export const buildEdgePoints = (
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  handlers: PositionHandler[]
): [number, number][] => {
  const points: [number, number][] = [[sourceX, sourceY]];
  for (let i = 0; i < handlers.length; i++) {
    points.push([handlers[i].x, handlers[i].y]);
  }
  points.push([targetX, targetY]);
  return points;
};

export function computeParallelCurveOffset(
  sourceId: string,
  targetId: string,
  parallelIndex: number,
  parallelCount: number
): number {
  if (parallelCount <= 1) return 0;
  const canonicalSign = sourceId <= targetId ? 1 : -1;
  return (parallelIndex - (parallelCount - 1) / 2) * 56 * canonicalSign;
}

export const buildEdgeSegments = (
  points: [number, number][],
  type: EdgePathType,
  sourcePosition: EdgeProps['sourcePosition'] = Position.Right,
  targetPosition: EdgeProps['targetPosition'] = Position.Left,
  parallelOffset = 0,
  isSelfLoop = false
): string[] => {
  if (points.length < 2) return [];

  if (isSelfLoop && points.length === 2) {
    const [sx, sy] = points[0];
    const [tx, ty] = points[1];
    return [`M ${sx},${sy} C ${sx + 55},${sy - 65} ${tx - 55},${ty - 65} ${tx},${ty}`];
  }

  if (points.length === 2 && parallelOffset !== 0 && type === 'bezier') {
    const [sx, sy] = points[0];
    const [tx, ty] = points[1];
    const dx = tx - sx;
    const dy = ty - sy;
    const len = Math.hypot(dx, dy);
    if (len > 1e-3) {
      const nx = -dy / len;
      const ny = dx / len;
      const cx = (sx + tx) / 2 + nx * parallelOffset;
      const cy = (sy + ty) / 2 + ny * parallelOffset;
      return [`M ${sx},${sy} Q ${cx},${cy} ${tx},${ty}`];
    }
  }

  const getPath =
    type === 'straight'
      ? getStraightPath
      : type === 'smoothstep'
      ? getSmoothStepPath
      : getBezierPath;

  if (points.length === 2) {
    const [path] = getPath({
      sourceX: points[0][0],
      sourceY: points[0][1],
      sourcePosition,
      targetX: points[1][0],
      targetY: points[1][1],
      targetPosition,
    });
    return [path];
  }

  // Intermediate bend points: compute smooth local directions instead of forcing outer handle tangents
  const segments: string[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const segSrcPos =
      i === 0
        ? sourcePosition
        : Math.abs(dx) >= Math.abs(dy)
        ? dx >= 0 ? Position.Right : Position.Left
        : dy >= 0 ? Position.Bottom : Position.Top;
    const segTgtPos =
      i === points.length - 2
        ? targetPosition
        : Math.abs(dx) >= Math.abs(dy)
        ? dx >= 0 ? Position.Left : Position.Right
        : dy >= 0 ? Position.Top : Position.Bottom;

    const [path] = getPath({
      sourceX: p0[0],
      sourceY: p0[1],
      sourcePosition: segSrcPos,
      targetX: p1[0],
      targetY: p1[1],
      targetPosition: segTgtPos,
    });
    segments.push(path);
  }
  return segments;
};

export const getEdgeCenter = (
  points: [number, number][],
  parallelOffset = 0,
  isSelfLoop = false
): { x: number; y: number } => {
  if (points.length < 2) return { x: 0, y: 0 };

  if (isSelfLoop && points.length === 2) {
    const [sx, sy] = points[0];
    const [tx, ty] = points[1];
    // Exact cubic Bezier midpoint at t=0.5 for M sx,sy C sx+55,sy-65 tx-55,ty-65 tx,ty
    return {
      x: (sx + tx) / 2,
      y: 0.125 * sy + 0.375 * (sy - 65) + 0.375 * (ty - 65) + 0.125 * ty,
    };
  }

  if (points.length === 2 && parallelOffset !== 0) {
    const [sx, sy] = points[0];
    const [tx, ty] = points[1];
    const dx = tx - sx;
    const dy = ty - sy;
    const len = Math.hypot(dx, dy);
    if (len > 1e-3) {
      const nx = -dy / len;
      const ny = dx / len;
      return {
        x: (sx + tx) / 2 + nx * parallelOffset * 0.5,
        y: (sy + ty) / 2 + ny * parallelOffset * 0.5,
      };
    }
  }

  const dists: number[] = [0];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    total += Math.hypot(dx, dy);
    dists.push(total);
  }

  if (total < 1e-5) return { x: points[0][0], y: points[0][1] - 28 };

  const half = total / 2;
  let idx = 0;
  while (idx < dists.length - 1 && dists[idx + 1] < half) idx++;

  const segLen = dists[idx + 1] - dists[idx];
  const t = segLen > 0 ? (half - dists[idx]) / segLen : 0.5;
  const p1 = points[idx];
  const p2 = points[idx + 1];

  return {
    x: p1[0] + (p2[0] - p1[0]) * t,
    y: p1[1] + (p2[1] - p1[1]) * t,
  };
};

export function formatEdgeBadgeText(
  subtype: EdgeSubtype,
  data: Record<string, unknown> | undefined,
  isTrigger: boolean,
  formatExpr: (expr: string) => string,
  resolvedValue?: number
): string | null {
  if (subtype === EdgeSubtype.Modifier) return null;

  const rawVal = String(data?.value ?? 1);
  const displayAmount = formatExpr(rawVal);
  const amountWithLive =
    resolvedValue !== undefined && String(resolvedValue) !== displayAmount
      ? `${displayAmount} (=${resolvedValue})`
      : displayAmount;

  if (subtype === EdgeSubtype.Probabilistic) {
    const rawProb = String(data?.probabilityValue ?? (data?.probability ?? 0.5));
    const exprProb = formatExpr(rawProb);
    const numProb = Number(exprProb);
    const probDisplay =
      !Number.isNaN(numProb) && exprProb.trim() !== ''
        ? `${Number((numProb * 100).toFixed(1))}%`
        : exprProb;
    if (isTrigger) return `🎲 ${probDisplay}`;
    return `🎲 ${probDisplay} · ×${amountWithLive}`;
  }

  if (subtype === EdgeSubtype.Conditional) {
    const isCustom = data?.conditionMode === 'custom';
    const rawOp = String(data?.conditionOperator ?? '==');
    const op = rawOp === '==' ? '=' : rawOp;
    const condVal = String(data?.conditionValue ?? '');
    const displayCond = formatExpr(condVal);
    const condText = isCustom ? displayCond : `${op} ${displayCond || '?'}`;
    if (isTrigger) return `if ${condText}`;
    return `if ${condText} → ${amountWithLive}`;
  }

  if (isTrigger) return '⚡';
  return amountWithLive;
}

export const getEdgeStyle = (
  edgeBlock: EdgeBlock,
  edgeSubtype: EdgeSubtype,
  isActive: boolean,
  toBeDeleted: boolean,
  baseStrokeWidth = 2,
  deadlocked = false,
  highlighted = false,
  simTraceFreq?: number,
  isSimulating = false,
  selected = false,
  overrideStyle?: { stroke?: string; opacity?: number; strokeWidth?: number }
): React.CSSProperties => {
  let strokeColor = '#334155'; // Slate 700 (high contrast on white)
  if (edgeBlock === EdgeBlock.Trigger && edgeSubtype === EdgeSubtype.Default) {
    strokeColor = '#0284c7'; // Sky 600
  } else if (edgeSubtype === EdgeSubtype.Probabilistic) {
    strokeColor = '#c026d3'; // Fuchsia 600
  } else if (edgeSubtype === EdgeSubtype.Conditional) {
    strokeColor = '#0891b2'; // Cyan 600
  } else if (edgeSubtype === EdgeSubtype.Modifier) {
    strokeColor = '#d97706'; // Amber 600
  }

  let finalStrokeColor = overrideStyle?.stroke ?? (isActive ? '#4f46e5' : selected ? '#4f46e5' : strokeColor);
  let finalStrokeWidth =
    overrideStyle?.strokeWidth ??
    (isActive ? 3.5 : selected ? Math.max(baseStrokeWidth + 1, 3) : baseStrokeWidth);
  let finalOpacity = toBeDeleted ? 0.3 : (overrideStyle?.opacity ?? 1);

  if (simTraceFreq !== undefined && !isSimulating) {
    const hue = 148;
    const lightness = 72 - simTraceFreq * 38;
    finalStrokeColor = `hsl(${hue}, 78%, ${lightness}%)`;
    finalStrokeWidth = Math.max(finalStrokeWidth, 2 + simTraceFreq * 6);
  }

  if (deadlocked) {
    finalStrokeColor = '#ef4444';
    finalStrokeWidth = 4;
    finalOpacity = 1;
  } else if (highlighted) {
    finalStrokeColor = '#0d9488'; // Teal 600
    finalStrokeWidth = 4;
    finalOpacity = 1;
  }

  const strokeDasharray =
    edgeSubtype === EdgeSubtype.Modifier
      ? '2,4'
      : edgeBlock === EdgeBlock.Trigger
      ? '6,4'
      : 'none';

  return {
    stroke: finalStrokeColor,
    strokeWidth: finalStrokeWidth,
    strokeDasharray,
    opacity: finalOpacity,
    transition: 'stroke 0.15s, stroke-width 0.15s, opacity 0.15s',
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

  if (total === 0) return { x: points[0][0], y: points[0][1] };

  const targetLen = progress * total;
  let prevLen = 0;
  for (let i = 0; i < lengths.length; i++) {
    const currLen = lengths[i];
    if (targetLen <= currLen || i === lengths.length - 1) {
      const segLen = currLen - prevLen;
      const t = segLen > 0 ? (targetLen - prevLen) / segLen : 0;
      const p1 = points[i];
      const p2 = points[i + 1];
      return {
        x: p1[0] + (p2[0] - p1[0]) * t,
        y: p1[1] + (p2[1] - p1[1]) * t,
      };
    }
    prevLen = currLen;
  }

  return { x: points[0][0], y: points[0][1] };
};
