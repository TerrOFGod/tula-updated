import { useEffect, useRef, MutableRefObject, useCallback } from "react";
import getStroke from "perfect-freehand";

type TimestampedPoint = {
  point: [number, number];
  timestamp: number;
};

const pathOptions = {
  size: 24,
  thinning: 0,
  smoothing: 0.5,
  streamline: 0.5,
  easing: (t: number) => t,
  start: { taper: false, cap: true },
  end: { taper: false, cap: true },
};

export const useEraserRenderer = (
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  trailPointsRef: MutableRefObject<TimestampedPoint[]>,
  isDrawingRef: MutableRefObject<boolean>,
  width: number,
  height: number,
) => {
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const animationFrame = useRef<number>(0);

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = width;
      canvasRef.current.height = height;
      ctxRef.current = canvasRef.current.getContext("2d");
    }
  }, [width, height, canvasRef]);

  const removeOldPoints = () => {
    if (trailPointsRef.current.length > 40) {
      trailPointsRef.current = trailPointsRef.current.slice(-40);
    }
  };

  const drawTrail = () => {
    if (!ctxRef.current || !canvasRef.current) return;
    ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    if (trailPointsRef.current.length < 2) return;
    const strokePoints: [number, number, number][] = trailPointsRef.current.map(({ point }) => [
      point[0],
      point[1],
      0.5,
    ]);
    const stroke = getStroke(strokePoints, pathOptions);
    if (stroke.length < 2) return;
    ctxRef.current.fillStyle = "#ef4444";
    ctxRef.current.globalAlpha = 0.6;
    ctxRef.current.beginPath();
    stroke.forEach(([x, y], i) => {
      if (i === 0) ctxRef.current!.moveTo(x, y);
      else ctxRef.current!.lineTo(x, y);
    });
    ctxRef.current.closePath();
    ctxRef.current.fill();
    ctxRef.current.globalAlpha = 1.0;
  };

  const animate = useCallback(() => {
    removeOldPoints();
    drawTrail();
    if (!isDrawingRef.current && trailPointsRef.current.length === 0) {
      animationFrame.current = 0;
      return;
    }
    animationFrame.current = requestAnimationFrame(animate);
  }, []);

  const startAnimation = useCallback(() => {
    if (animationFrame.current) return;
    animate();
  }, [animate]);

  const stopAnimation = useCallback(() => {
    if (animationFrame.current) {
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = 0;
    }
    if (ctxRef.current && canvasRef.current) {
      ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [canvasRef]);

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  return { startAnimation, stopAnimation };
};