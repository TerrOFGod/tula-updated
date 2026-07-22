import React from "react";
import { Handle, Position } from "@xyflow/react";
import { StructType } from '@tula/shared-types';
import { cn } from '@/shared/utils';
import { useStore } from '@/state/store/store';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/tooltip';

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
  nodeId,
  struct,
  styleClasses,
  sizeStyle,
  modifierStyle,
  children,
  showTarget = true,
  showSource = true,
}) => {
  const verifyResults = useStore(s => s.autoVerificationResults[nodeId]);
  const simTraceFreq = useStore(s => s.frequencies?.[nodeId]);
  const isSimulating = useStore(s => s.isSimulating);
  const isNextMicroStep = useStore(s => s.pendingTasks?.some(t => t.sourceId === nodeId));
  
  let dotColor = "";
  if (verifyResults && verifyResults.length > 0) {
    const allSatisfied = verifyResults.every(r => r.satisfied);
    dotColor = allSatisfied ? "bg-emerald-500" : "bg-red-500";
  }

  const hoveredTargetId = useStore(s => s.hoveredTriggerTargetId);

  const activeHighlight = isNextMicroStep ? "ring-4 ring-indigo-500 ring-offset-2 animate-pulse shadow-[0_0_15px_rgba(99,102,241,0.5)] z-50 scale-105" 
                        : (hoveredTargetId === nodeId) ? "ring-4 ring-yellow-400 ring-offset-2 shadow-[0_0_15px_rgba(250,204,21,0.5)] z-50 scale-105 transition-all duration-200" 
                        : "";

  const heatmapStyle: React.CSSProperties = {};
  if (simTraceFreq !== undefined && !isSimulating) {
    const hue = 140;
    // Base lightness 80% (visible light green) to 35% (deep green)
    const lightness = 80 - (simTraceFreq * 45);
    heatmapStyle.backgroundColor = `hsl(${hue}, 80%, ${lightness}%)`;
    heatmapStyle.borderColor = `hsl(${hue}, 80%, ${lightness - 20}%)`;
    // If lightness <= 65%, make text and icons white for better contrast
    if (lightness <= 65) {
      heatmapStyle.color = "white";
    }
  }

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
      <div className={cn(styleClasses, activeHighlight, "relative transition-all duration-500")} style={{ ...sizeStyle, ...modifierStyle, ...heatmapStyle }}>
        {dotColor && (
          <div className="absolute -top-1.5 -right-1.5 z-50">
            <TooltipProvider>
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
            </TooltipProvider>
          </div>
        )}
        {children}
      </div>
    </>
  );
};
