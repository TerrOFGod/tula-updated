"use client";

import { Panel } from "@xyflow/react";
import { useSimulation } from '@/features/simulation/hooks/use-simulation';
import { useAutoLayout } from "../hooks/use-auto-layout";
import { Button } from '@/shared/ui/button';
import { Switch } from '@/shared/ui/switch';
import { Label } from '@/shared/ui/label';
import { useRef } from "react";
import {
  Play,
  Square, 
  SkipForward,
  FastForward,
  StepForward,
  Eraser, 
  MousePointerClick,
  RotateCcw,
  Wand2,
  Bug,
  Download,
  Upload
} from "lucide-react";
import { useGraphIO } from "@/features/graph-import/use-graph-io";
import { useStore } from "@/state/store/store";
import { cn } from '@/shared/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { useLocale } from '@/shared/i18n/locale-context';

interface UnifiedCanvasHudProps {
  canvasMode: 'pan' | 'select' | 'eraser';
  setCanvasMode: (mode: 'pan' | 'select' | 'eraser') => void;
  className?: string;
}

export const UnifiedCanvasHud = ({
  canvasMode,
  setCanvasMode,
  className,
}: UnifiedCanvasHudProps) => {
  const { start, stop, step, reset, isRunning, isAnimating } = useSimulation();
  const { applyLayout } = useAutoLayout();
  const { locale, setLocale, t } = useLocale();
  const isDebugMode = useStore((state) => state.isDebugMode);
  const setIsDebugMode = useStore((state) => state.setIsDebugMode);
  const microStepCount = useStore((state) => state.microStepCount);
  const turnLimit = useStore((state) => state.turnLimit);
  const setTurnLimit = useStore((state) => state.setTurnLimit);
  const { exportGraph, importGraph } = useGraphIO();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importGraph(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  return (
    <Panel position="bottom-center" className={cn("z-50 mb-2 transition-transform duration-500 translate-y-[calc(100%-12px)] hover:translate-y-0 pb-4", className)}>
      <div className="flex items-center gap-4 rounded-full border border-neutral-200/80 bg-white/75 px-4 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.06)] backdrop-blur-md transition-colors duration-300 hover:bg-white/95">
        
        {/* SECTION 1: Canvas Mode Toggle & Layout */}
        <div className="flex items-center gap-2 border-r border-neutral-200/80 pr-4">
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />

          <TooltipProvider delayDuration={150}>
            {/* Import Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleImportClick}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Import Graph</span>
              </TooltipContent>
            </Tooltip>

            {/* Export Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={exportGraph}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Export Graph</span>
              </TooltipContent>
            </Tooltip>


            {/* Auto-Layout Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => applyLayout("LR")}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Wand2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Auto-Layout (Magic)</span>
              </TooltipContent>
            </Tooltip>

            {/* Canvas Mode Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 ml-2 bg-neutral-100 p-1 rounded-md">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("h-7 px-2 text-xs", canvasMode === 'pan' ? "bg-white shadow-sm text-indigo-700" : "text-neutral-500 hover:text-neutral-700")}
                    onClick={() => setCanvasMode('pan')}
                  >
                    <MousePointerClick className="h-3.5 w-3.5 mr-1" />
                    {t("pan")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("h-7 px-2 text-xs", canvasMode === 'select' ? "bg-white shadow-sm text-amber-700" : "text-neutral-500 hover:text-neutral-700")}
                    onClick={() => setCanvasMode('select')}
                  >
                    <div className="border border-dashed border-current h-3.5 w-3.5 mr-1 rounded-[2px]" />
                    {t("select")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("h-7 px-2 text-xs", canvasMode === 'eraser' ? "bg-white shadow-sm text-red-600 animate-pulse" : "text-neutral-500 hover:text-neutral-700")}
                    onClick={() => setCanvasMode('eraser')}
                  >
                    <Eraser className="h-3.5 w-3.5 mr-1" />
                    {t("eraser")}
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>{t("toggleCanvasMode")}</span>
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
            {/* Micro Step Counter */}
            <div className="flex items-center text-xs font-medium text-neutral-600 mr-2 bg-neutral-100 px-2 py-1 rounded-md">
              W: {microStepCount}
            </div>

            {/* Micro Step Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => step('micro')}
                  disabled={isRunning || isAnimating}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                >
                  <StepForward className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Micro Step</span>
              </TooltipContent>
            </Tooltip>

            {/* Turn Limit Input */}
            <div className="flex items-center gap-1 ml-1 mr-1">
              <input
                type="number"
                min="1"
                max="1000"
                value={turnLimit}
                onChange={(e) => setTurnLimit(Number(e.target.value) || 100)}
                className="w-12 h-6 text-xs text-center border border-neutral-300 rounded focus:outline-none focus:border-indigo-500 bg-white/50"
              />
            </div>

            {/* Turn Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => step('turn')}
                  disabled={isRunning || isAnimating}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                >
                  <FastForward className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Execute Turn</span>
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
                <span>{t("startContinuous")}</span>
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
                <span>{t("stopSimulation")}</span>
              </TooltipContent>
            </Tooltip>

            {/* Reset Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={reset}
                  disabled={isAnimating}
                  className="h-8 w-8 rounded-full hover:bg-amber-50 hover:text-amber-600 disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>{t("resetSimulation")}</span>
              </TooltipContent>
            </Tooltip>

            {/* Debug Mode Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsDebugMode(!isDebugMode)}
                  className={cn(
                    "h-8 w-8 rounded-full transition-all duration-300 ml-2",
                    isDebugMode 
                      ? "bg-purple-100 text-purple-600 hover:bg-purple-200" 
                      : "hover:bg-purple-50 hover:text-purple-600"
                  )}
                >
                  <Bug className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Debug Mode</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Language Switcher */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocale(locale === "en" ? "ru" : "en")}
            className="h-8 px-2 rounded-lg text-xs font-bold hover:bg-indigo-50 hover:text-indigo-600 ml-2 animate-scale-in"
          >
            {locale === "en" ? "🇬🇧 EN" : "🇷🇺 RU"}
          </Button>
        </div>

      </div>
    </Panel>
  );
};
