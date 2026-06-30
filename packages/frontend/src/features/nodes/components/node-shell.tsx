import React from "react";
import { Handle, Position } from "@xyflow/react";
import { StructType } from '@tula/shared-types';
import { cn } from '@/shared/utils';

interface NodeShellProps {
  nodeId: string;
  struct: StructType;
  styleClasses: string;
  sizeStyle: React.CSSProperties;
  modifierStyle?: React.CSSProperties;
  children: React.ReactNode;
  showTarget?: boolean;
  showSource?: boolean;
}

export const NodeShell: React.FC<NodeShellProps> = ({
  struct,
  styleClasses,
  sizeStyle,
  modifierStyle,
  children,
  showTarget = true,
  showSource = true,
}) => {
  return (
    <>
      {/* Top Handle */}
      <Handle 
        id="top"
        type="source" 
        position={Position.Top} 
        className="w-3 h-3 bg-neutral-300 border-2 border-white transition-all opacity-0 group-hover:opacity-100 hover:!bg-blue-500 hover:scale-125"
      />
      {/* Bottom Handle */}
      <Handle 
        id="bottom"
        type="source" 
        position={Position.Bottom} 
        className="w-3 h-3 bg-neutral-300 border-2 border-white transition-all opacity-0 group-hover:opacity-100 hover:!bg-blue-500 hover:scale-125"
      />
      {/* Left Handle */}
      <Handle 
        id="left"
        type="source" 
        position={Position.Left} 
        className="w-3 h-3 bg-neutral-300 border-2 border-white transition-all opacity-0 group-hover:opacity-100 hover:!bg-blue-500 hover:scale-125"
      />
      {/* Right Handle */}
      <Handle 
        id="right"
        type="source" 
        position={Position.Right} 
        className="w-3 h-3 bg-neutral-300 border-2 border-white transition-all opacity-0 group-hover:opacity-100 hover:!bg-blue-500 hover:scale-125"
      />
      <div className={cn(styleClasses)} style={{ ...sizeStyle, ...modifierStyle }}>
        {children}
      </div>
    </>
  );
};
