// app/features/nodes/components/draggable-node.tsx
import { useDraggable } from "@neodrag/react";
import { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { cn } from '@/shared/utils';
import { XYPosition } from "@xyflow/react";
import { LucideIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { useStore } from "@/state/store/store";

interface DraggableNodeProps {
  className?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
  nodeType: string;
  onDrop: (nodeType: string, position: XYPosition) => void;
  tooltipLabel?: string;
  tooltipClassName?: string;
  payload?: unknown;
}

export function DraggableNode({
  className,
  icon: Icon,
  children,
  nodeType,
  onDrop,
  tooltipLabel,
  tooltipClassName,
  payload,
}: DraggableNodeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const initialPosRef = useRef({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [cloneSize, setCloneSize] = useState({ width: 0, height: 0 });

  // Глобальный курсор
  useEffect(() => {
    document.body.style.cursor = isDragging ? "grabbing" : "";

    return () => {
      document.body.style.cursor = "";
    };
  }, [isDragging]);

  useDraggable(ref as React.RefObject<HTMLElement>, {
    axis: 'none',
    onDragStart: ({ event }: { event: MouseEvent }) => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        setCloneSize({ width: rect.width, height: rect.height });
        dragOffsetRef.current = {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        };
      }
      initialPosRef.current = {
        x: event.clientX - dragOffsetRef.current.x,
        y: event.clientY - dragOffsetRef.current.y,
      };
      setIsDragging(true);
      useStore.getState().startDragging({
        type: nodeType,
        payload,
      });
    },
    onDrag: ({ event }: { event: MouseEvent }) => {
      if (ghostRef.current) {
        const x = event.clientX - dragOffsetRef.current.x;
        const y = event.clientY - dragOffsetRef.current.y;
        ghostRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(2deg)`;
      }
    },
    onDragEnd: ({ event }: { event: MouseEvent }) => {
      setIsDragging(false);
      if (onDrop) {
        onDrop(nodeType, { x: event.clientX, y: event.clientY });
      }
      useStore.getState().stopDragging();
    },
  });

  // Содержимое элемента (общее для оригинала и клона)
  const content = children ? children : Icon ? <Icon /> : null;

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            ref={ref}
            className={cn(
              "cursor-grab select-none transition-opacity duration-150 z-50",
              isDragging && "opacity-0", // оригинал полностью прозрачен при перетаскивании
              className
            )}
          >
            {content}
          </div>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>{tooltipLabel}</p>
          <p>Drag to canvas</p>
        </TooltipContent>
      </Tooltip>

      {/* Клон-призрак – рендерим через портал в body, чтобы не обрезался сайдбаром */}
      {isDragging &&
        createPortal(
          <div
            ref={ghostRef}
            className="fixed pointer-events-none z-[100]"
            style={{
              left: 0,
              top: 0,
              width: cloneSize.width,
              height: cloneSize.height,
              opacity: 0.8,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              transform: `translate3d(${initialPosRef.current.x}px, ${initialPosRef.current.y}px, 0) rotate(2deg)`,
              transition: "none",
              willChange: "transform",
            }}
          >
            {/* Можно использовать те же стили, что и у оригинала, но с добавками */}
            <div className={cn(className, "cursor-grabbing")}>{content}</div>
          </div>,
          document.body
        )}
    </>
  );
}