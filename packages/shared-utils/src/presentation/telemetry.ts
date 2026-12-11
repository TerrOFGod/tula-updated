import { EdgeFlowStat } from '@tula/shared-types';

export interface AggregatedEdgeFlow {
  activations: number;
  totalAmount: number;
  score: number;
}

export interface SparklineGeometry {
  linePath: string;
  areaPath: string;
  min: number;
  max: number;
  trend: 'up' | 'down' | 'flat';
}

/**
 * Aggregates flow statistics across canonical edge IDs belonging to an aggregated view edge.
 */
export function computeAggregatedEdgeFlow(
  edgeIds: string[],
  flowMap: Record<string, EdgeFlowStat>
): AggregatedEdgeFlow {
  let activations = 0;
  let totalAmount = 0;
  const seen = new Set<string>();

  for (let i = 0; i < edgeIds.length; i++) {
    const eid = edgeIds[i];
    if (!eid || seen.has(eid)) continue;
    seen.add(eid);
    const stat = flowMap[eid];
    if (!stat) continue;
    activations += stat.activations || 0;
    totalAmount += stat.totalAmount || 0;
  }

  const score = totalAmount > 0 ? totalAmount : activations;
  return { activations, totalAmount, score };
}

/**
 * Normalizes an edge flow score logarithmically into [0.15, 1] (or 0 when inactive).
 */
export function computeHeatmapIntensity(score: number, maxScore: number): number {
  if (!Number.isFinite(score) || !Number.isFinite(maxScore) || score <= 0 || maxScore <= 0) {
    return 0;
  }
  const ratio = Math.log1p(score) / Math.log1p(maxScore);
  return Math.min(1, Math.max(0.15, 0.15 + 0.85 * ratio));
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

/**
 * Builds compact SVG polyline & area paths for a numeric pool history series.
 */
export function buildSparklinePath(
  values: number[],
  width: number,
  height: number,
  range?: [number, number]
): SparklineGeometry | null {
  if (!Array.isArray(values) || width <= 0 || height <= 0) return null;

  const clean: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (typeof v === 'number' && Number.isFinite(v)) {
      clean.push(v);
    }
  }
  if (clean.length < 2) return null;

  let dataMin = clean[0];
  let dataMax = clean[0];
  for (let i = 1; i < clean.length; i++) {
    if (clean[i] < dataMin) dataMin = clean[i];
    if (clean[i] > dataMax) dataMax = clean[i];
  }

  const hasValidRange =
    Array.isArray(range) &&
    range.length === 2 &&
    typeof range[0] === 'number' &&
    typeof range[1] === 'number' &&
    Number.isFinite(range[0]) &&
    Number.isFinite(range[1]) &&
    range[1] > range[0];

  const lo = hasValidRange ? range![0] : dataMin;
  const hi = hasValidRange ? range![1] : dataMax;
  const span = hi - lo;

  const n = clean.length;
  const padY = Math.min(1.5, height / 4);
  const innerH = Math.max(1, height - padY * 2);

  const coords: string[] = [];
  for (let i = 0; i < n; i++) {
    const x = round1((i / (n - 1)) * width);
    let y: number;
    if (span <= 0) {
      y = round1(height / 2);
    } else {
      const t = Math.min(1, Math.max(0, (clean[i] - lo) / span));
      y = round1(height - padY - t * innerH);
    }
    coords.push(`${x},${y}`);
  }

  const linePath = `M ${coords[0]} ${coords
    .slice(1)
    .map((c) => `L ${c}`)
    .join(' ')}`;
  const areaPath = `${linePath} L ${round1(width)},${round1(height)} L 0,${round1(height)} Z`;

  const first = clean[0];
  const last = clean[n - 1];
  const trend: 'up' | 'down' | 'flat' =
    last > first ? 'up' : last < first ? 'down' : 'flat';

  return {
    linePath,
    areaPath,
    min: dataMin,
    max: dataMax,
    trend,
  };
}
