import { LucideIcon } from "lucide-react";
import React from "react";

interface NodeContentProps {
  iconComponent: LucideIcon | undefined;
  label: string;
  children?: React.ReactNode;
  hideLabel?: boolean; // новый проп
}

export const NodeContent: React.FC<NodeContentProps> = ({ iconComponent: Icon, label, children, hideLabel = false  }) => (
  <>
    <div className="text-lg font-bold mb-1 flex items-center gap-1">
      {hideLabel && Icon && <Icon size={20} />}
      {!hideLabel && <span>{label}</span>}
    </div>
    {children && <div className="mt-1 w-full">{children}</div>}
  </>
);