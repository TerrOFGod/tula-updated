import { useRef, useEffect } from "react";
import { useEraser } from "../hooks/eraser/use-eraser";
import { useEraserRenderer } from "../hooks/eraser/use-eraser-renderer";

export function Eraser() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    width,
    height,
    trailPointsRef,
    isDrawingRef,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    resetTrail,
  } = useEraser();

  const { startAnimation, stopAnimation } = useEraserRenderer(
    canvasRef,
    trailPointsRef,
    isDrawingRef,
    width,
    height,
  );

  useEffect(() => {
    return () => {
      stopAnimation();
      resetTrail();
    };
  }, [stopAnimation, resetTrail]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    handlePointerDown(e);
    startAnimation();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    handlePointerUp(e);
    stopAnimation();
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="nopan nodrag tool-overlay"
      onPointerDown={onPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={onPointerUp}
    />
  );
}