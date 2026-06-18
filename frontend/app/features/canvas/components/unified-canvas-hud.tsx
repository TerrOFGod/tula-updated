"use client";

import { Panel } from "@xyflow/react";
import { useSimulation } from "@/lib/simulation/tree/hooks/use-simulation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Play, 
  Square, 
  SkipForward, 
  Eraser, 
  MousePointerClick 
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface UnifiedCanvasHudProps {
  isEraserActive: boolean;
  setIsEraserActive: (active: boolean) => void;
  className?: string;
}

export const UnifiedCanvasHud = ({
  isEraserActive,
  setIsEraserActive,
  className,
}: UnifiedCanvasHudProps) => {
  const { start, stop, step, isRunning, isAnimating } = useSimulation();

  return (
    <Panel position="top-left" className={cn("z-50 animate-scale-in", className)}>
      <div className="flex items-center gap-4 rounded-full border border-neutral-200/80 bg-white/75 px-4 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.06)] backdrop-blur-md transition-all duration-300 hover:bg-white/90">
        
        {/* SECTION 1: Canvas Mode Toggle */}
        <div className="flex items-center gap-2 border-r border-neutral-200/80 pr-4">
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2">
                  <Switch
                    id="hud-canvas-mode"
                    checked={isEraserActive}
                    onCheckedChange={setIsEraserActive}
                    className="data-[state=checked]:bg-red-500"
                  />
                  <Label htmlFor="hud-canvas-mode" className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-neutral-700 select-none">
                    {isEraserActive ? (
                      <>
                        <Eraser className="h-3.5 w-3.5 text-red-500 animate-pulse" />
                        <span>Eraser</span>
                      </>
                    ) : (
                      <>
                        <MousePointerClick className="h-3.5 w-3.5 text-indigo-600" />
                        <span>Select</span>
                      </>
                    )}
                  </Label>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Toggle canvas interaction mode</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* SECTION 2: Simulation Loop Controls */}
        <div className="flex items-center gap-1.5">
          {/* Status Indicator */}
          <div className="relative flex h-2 w-2 mr-1">
            {isRunning && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span className={cn(
              "relative inline-flex rounded-full h-2 w-2",
              isRunning ? "bg-emerald-500" : "bg-neutral-300"
            )}></span>
          </div>

          <TooltipProvider delayDuration={150}>
            {/* Step Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={step}
                  disabled={isRunning || isAnimating}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Execute simulation step</span>
              </TooltipContent>
            </Tooltip>

            {/* Start Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => start()}
                  disabled={isRunning}
                  className={cn(
                    "h-8 w-8 rounded-full transition-all duration-300 disabled:opacity-40",
                    isRunning 
                      ? "bg-emerald-500 text-white hover:bg-emerald-600" 
                      : "hover:bg-emerald-50 hover:text-emerald-600"
                  )}
                >
                  <Play className={cn("h-4 w-4", isRunning && "fill-current")} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Start continuous simulation</span>
              </TooltipContent>
            </Tooltip>

            {/* Stop Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={stop}
                  disabled={!isRunning}
                  className="h-8 w-8 rounded-full hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Stop simulation</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

      </div>
    </Panel>
  );
};
