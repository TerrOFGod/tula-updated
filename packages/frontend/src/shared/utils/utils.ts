// Utility functions for geometric intersection detection

// Type definitions for better type safety
type Point = [number, number];
type Rectangle = { x: number; y: number; width: number; height: number };

// Check if two line segments intersect
function lineSegmentsIntersect(
  p1: Point,
  p2: Point,
  p3: Point,
  p4: Point,
): boolean {
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  const [x3, y3] = p3;
  const [x4, y4] = p4;

  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(denom) < 1e-10) return false; // Lines are parallel

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

// Check if a point is inside a rectangle
function pointInRectangle(point: Point, rect: Rectangle): boolean {
  const [x, y] = point;
  return (
    x >= rect.x &&
    x <= rect.x + rect.width &&
    y >= rect.y &&
    y <= rect.y + rect.height
  );
}

// Get the four edges of a rectangle as line segments
function getRectangleEdges(rect: Rectangle): [Point, Point][] {
  const { x, y, width, height } = rect;
  return [
    [
      [x, y],
      [x + width, y],
    ], // top edge
    [
      [x + width, y],
      [x + width, y + height],
    ], // right edge
    [
      [x + width, y + height],
      [x, y + height],
    ], // bottom edge
    [
      [x, y + height],
      [x, y],
    ], // left edge
  ];
}

// Check if a polyline (series of connected line segments) intersects with a rectangle
export function polylineIntersectsRectangle(
  points: Point[],
  rect: Rectangle,
): boolean {
  if (points.length < 2) return false;

  // Early return if any point is inside the rectangle
  for (const point of points) {
    if (pointInRectangle(point, rect)) {
      return true;
    }
  }

  // Check if any line segment intersects with rectangle edges
  const rectEdges = getRectangleEdges(rect);

  for (let i = 0; i < points.length - 1; i++) {
    const lineStart = points[i];
    const lineEnd = points[i + 1];

    for (const [edgeStart, edgeEnd] of rectEdges) {
      if (lineSegmentsIntersect(lineStart, lineEnd, edgeStart, edgeEnd)) {
        return true;
      }
    }
  }

  return false;
}

// Calculate distance between two points
function distanceBetweenPoints(p1: Point, p2: Point): number {
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

// Calculate squared distance from a point to a line segment (zero allocations)
function pointToSegmentDistSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const ex = px - x1;
    const ey = py - y1;
    return ex * ex + ey * ey;
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx - px;
  const cy = y1 + t * dy - py;
  return cx * cx + cy * cy;
}

// Check if two paths intersect using AABB pre-check and zero-allocation proximity check
export function pathsIntersect(
  path1: Point[],
  path2: Point[],
  threshold: number = 1,
  path2Bounds?: { minX: number; minY: number; maxX: number; maxY: number },
): boolean {
  if (path1.length < 2 || path2.length < 2) return false;

  if (path2Bounds) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < path1.length; i++) {
      const x = path1[i][0];
      const y = path1[i][1];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    if (
      maxX + threshold < path2Bounds.minX ||
      minX - threshold > path2Bounds.maxX ||
      maxY + threshold < path2Bounds.minY ||
      minY - threshold > path2Bounds.maxY
    ) {
      return false;
    }
  }

  // First, do the more precise line segment intersection check
  for (let i = 0; i < path1.length - 1; i++) {
    const a = path1[i];
    const b = path1[i + 1];
    for (let j = 0; j < path2.length - 1; j++) {
      if (lineSegmentsIntersect(a, b, path2[j], path2[j + 1])) {
        return true;
      }
    }
  }

  // If no exact intersection, check for proximity based on threshold
  if (threshold > 0) {
    const thresholdSq = threshold * threshold;
    for (let i = 0; i < path1.length - 1; i++) {
      const [x1, y1] = path1[i];
      const [x2, y2] = path1[i + 1];

      for (let j = 0; j < path2.length - 1; j++) {
        const [x3, y3] = path2[j];
        const [x4, y4] = path2[j + 1];

        if (
          pointToSegmentDistSq(x1, y1, x3, y3, x4, y4) <= thresholdSq ||
          pointToSegmentDistSq(x2, y2, x3, y3, x4, y4) <= thresholdSq ||
          pointToSegmentDistSq(x3, y3, x1, y1, x2, y2) <= thresholdSq ||
          pointToSegmentDistSq(x4, y4, x1, y1, x2, y2) <= thresholdSq
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

// Simplified path sampling for cases where you need discrete points
export function samplePathPoints(
  points: Point[],
  maxDistance: number = 5,
): Point[] {
  if (points.length < 2) return [...points];

  const result: Point[] = [points[0]];

  for (let i = 1; i < points.length; i++) {
    const prev = result[result.length - 1];
    const current = points[i];
    const distance = distanceBetweenPoints(prev, current);

    if (distance > maxDistance) {
      // Add intermediate points
      const numSegments = Math.ceil(distance / maxDistance);
      for (let j = 1; j < numSegments; j++) {
        const t = j / numSegments;
        const interpolated: Point = [
          prev[0] + (current[0] - prev[0]) * t,
          prev[1] + (current[1] - prev[1]) * t,
        ];
        result.push(interpolated);
      }
    }

    result.push(current);
  }

  return result;
}