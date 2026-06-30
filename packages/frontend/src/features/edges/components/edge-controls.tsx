import React from 'react';
import { EdgeLabelRenderer } from '@xyflow/react';
import { PositionHandler } from '../model/edge.types';

interface EdgeControlPointProps {
  handler: PositionHandler;
  index: number;
  stroke: string;
  strokeWidth: number;
  onDragStart: (index: number) => void;
  onDragMove: (index: number, x: number, y: number) => void;
  onDragEnd: () => void;
  onDelete: (index: number) => void;
}

const EdgeControlPoint: React.FC<EdgeControlPointProps> = ({
  handler,
  index,
  stroke,
  strokeWidth,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDelete,
}) => {
  const { x, y, active } = handler;

  const handleMouseMove = (event: React.MouseEvent) => {
    if (active === -1) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    // Координаты должны передаваться извне – упростим: пусть onDragMove сам получает позицию
    // Для простоты передадим event.clientX/clientY
    onDragMove(index, event.clientX, event.clientY);
  };

  return (
    <EdgeLabelRenderer>
      <div
        className="nopan positionHandlerContainer"
        style={{
          position: 'absolute',
          transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
          pointerEvents: 'all',
        }}
      >
        <div
          className={`positionHandlerEventContainer ${active !== -1 ? 'active' : ''}`}
          onMouseMove={handleMouseMove}
          onMouseUp={onDragEnd}
        >
          <button
            className="positionHandler"
            style={{
              backgroundColor: stroke,
              width: strokeWidth + 2,
              height: strokeWidth + 2,
              border: '5px transparent',
            }}
            onMouseDown={() => onDragStart(index)}
            onContextMenu={(e) => {
              e.preventDefault();
              onDelete(index);
            }}
          />
        </div>
      </div>
    </EdgeLabelRenderer>
  );
};

interface EdgeControlsProps {
  edgeId: string;
  handlers: PositionHandler[];
  stroke: string;
  strokeWidth: number;
  onDragStart: (edgeId: string, index: number) => void;
  onDragMove: (edgeId: string, index: number, clientX: number, clientY: number) => void;
  onDragEnd: (edgeId: string) => void;
  onDeleteHandler: (edgeId: string, index: number) => void;
}

export const EdgeControls: React.FC<EdgeControlsProps> = ({
  edgeId,
  handlers,
  stroke,
  strokeWidth,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDeleteHandler,
}) => {
  return (
    <>
      {handlers.map((handler, idx) => (
        <EdgeControlPoint
          key={`${edgeId}-handler-${idx}`}
          index={idx}
          handler={handler}
          stroke={stroke}
          strokeWidth={strokeWidth}
          onDragStart={(index) => onDragStart(edgeId, index)}
          onDragMove={(index, clientX, clientY) => onDragMove(edgeId, index, clientX, clientY)}
          onDragEnd={() => onDragEnd(edgeId)}
          onDelete={(index) => onDeleteHandler(edgeId, index)}
        />
      ))}
    </>
  );
};