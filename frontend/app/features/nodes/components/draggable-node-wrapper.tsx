import React from 'react';
import { useNodeDragDrop } from '../hooks/use-node-drag-drop';
import { DraggableNode as BaseDraggableNode } from './draggable-node'; // переиспользуем старый, но можно переписать
import { LucideIcon } from 'lucide-react';

interface DraggableNodeWrapperProps {
  nodeType: string;
  className?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
  tooltipLabel?: string;
}

export const DraggableNodeWrapper: React.FC<DraggableNodeWrapperProps> = ({
  nodeType,
  className,
  icon,
  children,
  tooltipLabel,
}) => {
  const { handleDrop } = useNodeDragDrop();
  return (
    <BaseDraggableNode
      className={className}
      nodeType={nodeType}
      onDrop={handleDrop}
      icon={icon}
      tooltipLabel={tooltipLabel}
    >
      {children}
    </BaseDraggableNode>
  );
};