import { useRef, useEffect } from "react";
import { useEraser } from "../hooks/eraser/use-eraser";
import { useEraserRenderer } from "../hooks/eraser/use-eraser-renderer";

export function Eraser() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    width,
    height,
    trailPoints,
    isDrawing,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    resetTrail,
  } = useEraser();

  const trailPointsRef = useRef(trailPoints);
  const isDrawingRef = useRef(isDrawing);
  useEffect(() => {
    trailPointsRef.current = trailPoints;
    isDrawingRef.current = isDrawing;
  }, [trailPoints, isDrawing]);

  const { startAnimation } = useEraserRenderer(
    canvasRef,
    trailPointsRef,
    isDrawingRef,
    width,
    height,
  );

  useEffect(() => {
    startAnimation();
    return () => {
      resetTrail();
    };
  }, [startAnimation, resetTrail]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="nopan nodrag tool-overlay"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    />
  );
}