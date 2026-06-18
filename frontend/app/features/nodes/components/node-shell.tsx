import React from "react";
import { Handle, Position } from "@xyflow/react";
import { StructType } from "shared";
import { cn } from "@/lib/utils";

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
      {showTarget && <Handle type="target" position={Position.Left} />}
      {showSource && <Handle type="source" position={Position.Right} />}
      <div className={cn(styleClasses)} style={{ ...sizeStyle, ...modifierStyle }}>
        {children}
      </div>
    </>
  );
};
