import React from "react";
import { Handle, Position } from "@xyflow/react";
import { StructType } from '@tula/shared-types';
import { cn } from '@/shared/utils';
import { useStore } from '@/state/store/store';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';

interface NodeShellProps {
  nodeId: string;
  struct: StructType;
  styleClasses: string;
  sizeStyle: React.CSSProperties;
  clusterColor?: string;
  children: React.ReactNode;
  showTarget?: boolean;
  showSource?: boolean;
}

export const NodeShell: React.FC<NodeShellProps> = ({
  nodeId,
  styleClasses,
  sizeStyle,
  clusterColor,
  children,
  showTarget = true,
  showSource = true,
}) => {
  const verifyResults = useStore(s => s.autoVerificationResults[nodeId]);
  const simTraceFreq = useStore(s => s.isSimulating ? undefined : s.frequencies?.[nodeId]);
  const isNextMicroStep = useStore(s => s.pendingTasks?.some(t => t.sourceId === nodeId));
  const isHoveredTarget = useStore(s => s.hoveredTriggerTargetId === nodeId);

  let dotColor = "";
  if (verifyResults && verifyResults.length > 0) {
    const allSatisfied = verifyResults.every(r => r.satisfied);
    dotColor = allSatisfied ? "bg-emerald-500" : "bg-red-500";
  }

  const activeHighlight = isNextMicroStep ? "ring-4 ring-indigo-500 ring-offset-2 animate-pulse shadow-[0_0_15px_rgba(99,102,241,0.5)] z-50 scale-105" 
                        : isHoveredTarget ? "ring-4 ring-yellow-400 ring-offset-2 shadow-[0_0_15px_rgba(250,204,21,0.5)] z-50 scale-105 transition-all duration-200" 
                        : "";

  // Non-destructive heatmap overlay: outer halo glow + crisp corner percentage badge
  const heatmapStyle: React.CSSProperties = {};
  if (simTraceFreq !== undefined) {
    const alpha = (0.25 + simTraceFreq * 0.65).toFixed(2);
    heatmapStyle.boxShadow = `0 0 0 3px rgba(16, 185, 129, ${alpha}), 0 4px 14px rgba(16, 185, 129, ${(0.12 + simTraceFreq * 0.35).toFixed(2)})`;
  }

  const showHandles = showSource || showTarget;
  const handleType = showSource ? "source" : "target";
  const handleClass =
    "w-3 h-3 bg-white border-2 border-slate-400 transition-opacity duration-150 opacity-0 group-hover:opacity-100 hover:!bg-indigo-600 hover:!border-white hover:scale-125";

  return (
    <>
      {showHandles && (
        <>
          <Handle id="top" type={handleType} position={Position.Top} className={handleClass} />
          <Handle id="bottom" type={handleType} position={Position.Bottom} className={handleClass} />
          <Handle id="left" type={handleType} position={Position.Left} className={handleClass} />
          <Handle id="right" type={handleType} position={Position.Right} className={handleClass} />
        </>
      )}
      <div
        className={cn(styleClasses, activeHighlight, "relative")}
        style={{ ...sizeStyle, ...heatmapStyle }}
      >
        {clusterColor && (
          <div
            className="absolute top-0 left-3 right-3 h-1 rounded-b-full pointer-events-none"
            style={{ backgroundColor: clusterColor }}
          />
        )}
        {simTraceFreq !== undefined && (
          <div
            className="absolute -top-2 left-1.5 z-40 px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold leading-none shadow-sm border border-white pointer-events-none"
            title={`Traversal frequency: ${(simTraceFreq * 100).toFixed(0)}%`}
          >
            {Math.round(simTraceFreq * 100)}%
          </div>
        )}
        {dotColor && (
          <div className="absolute -top-1.5 -right-1.5 z-50">
            <Tooltip delayDuration={100}>
              <TooltipTrigger asChild>
                <div className={cn("w-3 h-3 rounded-full border-2 border-white shadow-sm cursor-help", dotColor)} />
              </TooltipTrigger>
              <TooltipContent side="right" className="flex flex-col gap-1 w-48 p-2 bg-white rounded-md border shadow-2xl text-[10px] text-neutral-800">
                <div className="font-semibold mb-1">Verification Status</div>
                {verifyResults?.map((r, idx) => (
                  <div key={idx} className={cn("flex justify-between items-center p-1 rounded", r.satisfied ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800")}>
                    <span className="truncate mr-2" title={r.formula}>{r.type}</span>
                    {r.satisfied ? <ShieldCheck className="h-3 w-3 flex-shrink-0" /> : <AlertTriangle className="h-3 w-3 flex-shrink-0" />}
                  </div>
                ))}
              </TooltipContent>
            </Tooltip>
          </div>
        )}
        {children}
      </div>
    </>
  );
};
