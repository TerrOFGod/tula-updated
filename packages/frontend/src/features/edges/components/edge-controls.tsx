import React, { memo, useEffect, useState } from 'react';
import { EdgeLabelRenderer } from '@xyflow/react';
import { PositionHandler } from '../model/edge.types';

interface EdgeControlPointProps {
  handler: PositionHandler;
  index: number;
  stroke: string;
  selected: boolean;
  onDragStart: (index: number) => void;
  onDragMove: (index: number, x: number, y: number) => void;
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

  useEffect(() => {
    if (!dragging) return;
    const handlePointerMove = (event: PointerEvent) => {
      onDragMove(index, event.clientX, event.clientY);
    };
    const handlePointerUp = () => {
      setDragging(false);
      onDragEnd();
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragging, index, onDragMove, onDragEnd]);

  return (
    <EdgeLabelRenderer>
      <div
        className="nopan nodrag"
        style={{
          position: 'absolute',
          transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
          pointerEvents: 'all',
          zIndex: selected || dragging ? 1005 : 995,
        }}
      >
        <button
          type="button"
          title="Drag to move · Right-click to remove bend point"
          className={`w-3.5 h-3.5 rounded-full bg-white border-2 shadow-sm cursor-grab active:cursor-grabbing transition-all ${
            selected || dragging || active !== -1
              ? 'opacity-100 scale-110'
              : 'opacity-45 hover:opacity-100 hover:scale-125'
          }`}
          style={{ borderColor: stroke }}
          onPointerDown={(e) => {
            e.stopPropagation();
            setDragging(true);
            onDragStart(index);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete(index);
          }}
        />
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
  onDragMove: (edgeId: string, index: number, clientX: number, clientY: number) => void;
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
          onDragMove={(index, clientX, clientY) => onDragMove(edgeId, index, clientX, clientY)}
          onDragEnd={() => onDragEnd(edgeId)}
          onDelete={(index) => onDeleteHandler(edgeId, index)}
        />
      ))}
    </>
  );
});

EdgeControls.displayName = 'EdgeControls';
