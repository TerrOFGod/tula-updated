import React, { memo, useEffect, useRef, useState } from 'react';
import { EdgeLabelRenderer } from '@xyflow/react';
import { PositionHandler } from '../model/edge.types';

interface EdgeControlPointProps {
  handler: PositionHandler;
  index: number;
  stroke: string;
  selected: boolean;
  onDragStart: (index: number) => void;
  onDragMove: (index: number, x: number, y: number, shiftKey?: boolean) => void;
  onDragEnd: () => void;
  onDelete: (index: number) => void;
}

const EdgeControlPoint: React.FC<EdgeControlPointProps> = memo(({
  handler,
  index,
  stroke,
  selected,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDelete,
}) => {
  const { x, y, active } = handler;
  const [dragging, setDragging] = useState(false);

  const callbacksRef = useRef({ index, onDragStart, onDragMove, onDragEnd, onDelete });
  callbacksRef.current = { index, onDragStart, onDragMove, onDragEnd, onDelete };

  const activeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      activeCleanupRef.current?.();
      activeCleanupRef.current = null;
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    activeCleanupRef.current?.();

    const targetEl = e.currentTarget;
    const pointerId = e.pointerId;

    try {
      targetEl.setPointerCapture(pointerId);
    } catch {
      // Safe fallback if browser does not allow pointer capture on detached/synthetic elements
    }

    setDragging(true);
    callbacksRef.current.onDragStart(callbacksRef.current.index);

    let rafId: number | null = null;
    let pendingMove: { x: number; y: number; shiftKey: boolean } | null = null;
    let finished = false;

    const flushPendingMove = () => {
      if (!pendingMove) return;
      const move = pendingMove;
      pendingMove = null;
      callbacksRef.current.onDragMove(
        callbacksRef.current.index,
        move.x,
        move.y,
        move.shiftKey
      );
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      if (event.cancelable) event.preventDefault();
      pendingMove = { x: event.clientX, y: event.clientY, shiftKey: event.shiftKey };
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          flushPendingMove();
        });
      }
    };

    const cleanup = (flush: boolean) => {
      if (finished) return;
      finished = true;

      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (flush) {
        flushPendingMove();
      } else {
        pendingMove = null;
      }

      window.removeEventListener('pointermove', handlePointerMove, true);
      window.removeEventListener('pointerup', handlePointerEnd, true);
      window.removeEventListener('pointercancel', handlePointerEnd, true);
      window.removeEventListener('blur', handleBlur);

      try {
        if (targetEl.hasPointerCapture(pointerId)) {
          targetEl.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore if element unmounted or already released
      }

      activeCleanupRef.current = null;
      setDragging(false);
      callbacksRef.current.onDragEnd();
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      if (event.cancelable) event.preventDefault();
      cleanup(true);
    };

    const handleBlur = () => {
      cleanup(false);
    };

    activeCleanupRef.current = () => cleanup(false);

    window.addEventListener('pointermove', handlePointerMove, true);
    window.addEventListener('pointerup', handlePointerEnd, true);
    window.addEventListener('pointercancel', handlePointerEnd, true);
    window.addEventListener('blur', handleBlur);
  };

  const isHighlighted = selected || dragging || active !== -1;

  return (
    <EdgeLabelRenderer>
      <div
        className="nopan nodrag"
        style={{
          position: 'absolute',
          transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
          pointerEvents: 'all',
          zIndex: selected || dragging ? 1005 : 995,
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        <button
          type="button"
          draggable={false}
          title="Перетащить (Shift — выровнять) · Двойной клик или ПКМ — удалить точку"
          className="nodrag nopan w-7 h-7 flex items-center justify-center bg-transparent rounded-full cursor-grab active:cursor-grabbing focus:outline-none group"
          style={{ touchAction: 'none', userSelect: 'none' }}
          onDragStart={(e) => e.preventDefault()}
          onMouseDown={(e) => {
            if (e.button === 0) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={handlePointerDown}
          onDoubleClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            callbacksRef.current.onDelete(callbacksRef.current.index);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            callbacksRef.current.onDelete(callbacksRef.current.index);
          }}
        >
          <span
            className={`pointer-events-none block w-3.5 h-3.5 rounded-full bg-white border-2 shadow-sm ${
              dragging
                ? 'transition-none opacity-100 scale-125 ring-2 ring-indigo-300'
                : isHighlighted
                  ? 'transition-transform opacity-100 scale-110'
                  : 'transition-transform opacity-65 group-hover:opacity-100 group-hover:scale-125'
            }`}
            style={{ borderColor: stroke }}
          />
        </button>
      </div>
    </EdgeLabelRenderer>
  );
});

EdgeControlPoint.displayName = 'EdgeControlPoint';

interface EdgeControlsProps {
  edgeId: string;
  handlers: PositionHandler[];
  stroke: string;
  selected?: boolean;
  onDragStart: (edgeId: string, index: number) => void;
  onDragMove: (edgeId: string, index: number, clientX: number, clientY: number, shiftKey?: boolean) => void;
  onDragEnd: (edgeId: string) => void;
  onDeleteHandler: (edgeId: string, index: number) => void;
}

export const EdgeControls: React.FC<EdgeControlsProps> = memo(({
  edgeId,
  handlers,
  stroke,
  selected = false,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDeleteHandler,
}) => {
  if (handlers.length === 0) return null;

  return (
    <>
      {handlers.map((handler, idx) => (
        <EdgeControlPoint
          key={`${edgeId}-handler-${idx}`}
          index={idx}
          handler={handler}
          stroke={stroke}
          selected={selected}
          onDragStart={(index) => onDragStart(edgeId, index)}
          onDragMove={(index, clientX, clientY, shiftKey) =>
            onDragMove(edgeId, index, clientX, clientY, shiftKey)
          }
          onDragEnd={() => onDragEnd(edgeId)}
          onDelete={(index) => onDeleteHandler(edgeId, index)}
        />
      ))}
    </>
  );
});

EdgeControls.displayName = 'EdgeControls';
