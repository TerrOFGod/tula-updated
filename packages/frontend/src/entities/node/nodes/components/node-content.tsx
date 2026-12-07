import { LucideIcon } from "lucide-react";
import React from "react";

interface NodeContentProps {
  iconComponent: LucideIcon | undefined;
  label: string;
  children?: React.ReactNode;
  hideLabel?: boolean;
}

export const NodeContent: React.FC<NodeContentProps> = ({
  iconComponent: Icon,
  label,
  children,
  hideLabel = false,
}) => (
  <>
    <div className="text-base font-bold leading-tight flex items-center justify-center gap-1.5 tabular-nums">
      {hideLabel && Icon && <Icon size={18} strokeWidth={2.2} />}
      {!hideLabel && (
        <>
          {Icon && <Icon size={14} strokeWidth={2.2} className="opacity-70 shrink-0" />}
          <span>{label}</span>
        </>
      )}
    </div>
    {children && <div className="mt-1 w-full">{children}</div>}
  </>
);
