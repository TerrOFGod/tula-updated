"use client";

import { Panel } from "@xyflow/react";
import { useSimulation } from '@/features/simulation/hooks/use-simulation';
import { useAutoLayout } from "../hooks/use-auto-layout";
import { Button } from '@/shared/ui/button';
import { Switch } from '@/shared/ui/switch';
import { Label } from '@/shared/ui/label';
import { useRef, memo } from "react";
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
  Upload,
  Camera,
  LayoutGrid,
  Crosshair,
  ArrowRight,
  ArrowDown,
  Layers,
  Shuffle
} from "lucide-react";
import { useGraphIO } from "@/features/graph-import/use-graph-io";
import { useStore } from "@/state/store/store";
import { cn } from '@/shared/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/ui/tooltip';
import { useLocale } from '@/shared/i18n/locale-context';

interface UnifiedCanvasHudProps {
  canvasMode: 'pan' | 'select' | 'eraser';
  setCanvasMode: (mode: 'pan' | 'select' | 'eraser') => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  focusMode?: boolean;
  onToggleFocusMode?: () => void;
  layoutDir?: 'RIGHT' | 'DOWN';
  onToggleLayoutDir?: () => void;
  onOpenSvgExport?: () => void;
  className?: string;
}

export const UnifiedCanvasHud = memo(function UnifiedCanvasHud({
  canvasMode,
  setCanvasMode,
  showGrid = false,
  onToggleGrid,
  focusMode = false,
  onToggleFocusMode,
  layoutDir = 'RIGHT',
  onToggleLayoutDir,
  onOpenSvgExport,
  className,
}: UnifiedCanvasHudProps) {
  const { start, stop, step, stepComponent, stepLogicalTick, runSession, reset, isRunning, isAnimating } = useSimulation();
  const { applyLayout } = useAutoLayout();
  const { locale, setLocale, t } = useLocale();
  const isDebugMode = useStore((state) => state.isDebugMode);
  const setIsDebugMode = useStore((state) => state.setIsDebugMode);
  const microStepCount = useStore((state) => state.microStepCount);
  const logicalTickCount = useStore((state) => state.logicalTickCount);
  const sessionTargetTicks = useStore((state) => state.sessionTargetTicks);
  const setSessionTargetTicks = useStore((state) => state.setSessionTargetTicks);
  const useSeed = useStore((state) => state.useSeed);
  const setUseSeed = useStore((state) => state.setUseSeed);
  const rngSeed = useStore((state) => state.rngSeed);
  const setRngSeed = useStore((state) => state.setRngSeed);
  const generateNewSeed = useStore((state) => state.generateNewSeed);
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
    <Panel position="bottom-center" className={cn("z-50 mb-3", className)}>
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
              <TooltipContent side="top" className="text-xs">
                <span>Import Graph</span>
              </TooltipContent>
            </Tooltip>

            {/* Export JSON Button */}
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
              <TooltipContent side="top" className="text-xs">
                <span>{locale === "ru" ? "Экспорт JSON" : "Export JSON"}</span>
              </TooltipContent>
            </Tooltip>

            {/* Export Publication SVG Button */}
            {onOpenSvgExport && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onOpenSvgExport}
                    className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <span>{locale === "ru" ? "Экспорт SVG островков" : "Export SVG Snapshots"}</span>
                </TooltipContent>
              </Tooltip>
            )}

            {/* Auto-Layout Button & Direction Toggle */}
            <div className="flex items-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => applyLayout(layoutDir)}
                    className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Wand2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <span>{locale === "ru" ? `Авто-раскладка (${layoutDir === 'RIGHT' ? 'слева направо' : 'сверху вниз'})` : `Auto-Layout (${layoutDir === 'RIGHT' ? 'Left → Right' : 'Top → Bottom'})`}</span>
                </TooltipContent>
              </Tooltip>
              {onToggleLayoutDir && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={onToggleLayoutDir}
                      className="h-7 w-7 rounded-full hover:bg-indigo-50 hover:text-indigo-600 text-neutral-500"
                    >
                      {layoutDir === 'RIGHT' ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    <span>{locale === "ru" ? "Направление авто-раскладки" : "Toggle layout direction"}</span>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Background Grid Toggle (off by default for clean article screenshots) */}
            {onToggleGrid && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggleGrid}
                    className={cn(
                      "h-8 w-8 rounded-full",
                      showGrid ? "bg-indigo-50 text-indigo-600" : "text-neutral-500 hover:bg-neutral-100"
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <span>{locale === "ru" ? "Сетка фона" : "Toggle background grid"}</span>
                </TooltipContent>
              </Tooltip>
            )}

            {/* 1-Hop Neighborhood Focus Mode */}
            {onToggleFocusMode && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggleFocusMode}
                    className={cn(
                      "h-8 w-8 rounded-full",
                      focusMode ? "bg-indigo-50 text-indigo-600" : "text-neutral-500 hover:bg-neutral-100"
                    )}
                  >
                    <Crosshair className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <span>{locale === "ru" ? "Фокус на соседях (1-hop)" : "Focus 1-hop neighborhood"}</span>
                </TooltipContent>
              </Tooltip>
            )}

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
              <TooltipContent side="top" className="text-xs">
                <span>{t("toggleCanvasMode")}</span>
              </TooltipContent>
            </Tooltip>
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

          {/* Counters: Microsteps & Logical Ticks */}
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-600 mr-1.5 bg-neutral-100 px-2 py-1 rounded-md whitespace-nowrap">
              <span>Step: {microStepCount}</span>
              <span className="text-neutral-300">|</span>
              <span className="text-indigo-700 font-semibold">Tick: {logicalTickCount}</span>
            </div>

            {/* 1. Micro Step */}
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
              <TooltipContent side="top" className="text-xs">
                <span>{locale === "ru" ? "Микрошаг" : "Micro Step"}</span>
              </TooltipContent>
            </Tooltip>

            {/* 2. Component Step */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => stepComponent()}
                  disabled={isRunning || isAnimating}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                >
                  <Layers className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{locale === "ru" ? "Шаг компонента" : "Step Component"}</span>
              </TooltipContent>
            </Tooltip>

            {/* 3. Logical Game Tick */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => stepLogicalTick()}
                  disabled={isRunning || isAnimating}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                >
                  <FastForward className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{locale === "ru" ? "Игровой такт" : "Logical Tick"}</span>
              </TooltipContent>
            </Tooltip>

            {/* 4. Session Run (N Ticks) */}
            <div className="flex items-center gap-1 ml-1 mr-1 bg-neutral-100/80 rounded-full px-2 py-0.5">
              <span className="text-[10px] font-medium text-neutral-500">{locale === "ru" ? "Такты:" : "Ticks:"}</span>
              <input
                type="number"
                min="1"
                max="1000"
                value={sessionTargetTicks}
                onChange={(e) => setSessionTargetTicks(Number(e.target.value) || 10)}
                className="w-11 h-6 text-xs text-center border border-neutral-300 rounded focus:outline-none focus:border-indigo-500 bg-white"
              />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => runSession()}
                    disabled={isRunning || isAnimating}
                    className="h-7 w-7 rounded-full hover:bg-indigo-100 hover:text-indigo-700 disabled:opacity-40"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <span>{locale === "ru" ? "Сессия (до N тактов / GAME_END)" : "Run Session (N ticks)"}</span>
                </TooltipContent>
              </Tooltip>
            </div>

            {/* Seed Mode (Variant A: ON = seeded PRNG, OFF = Math.random) */}
            <div className="flex items-center gap-1.5 border-l border-r border-neutral-200/80 px-2 mx-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1.5">
                    <Switch
                      checked={useSeed}
                      onCheckedChange={setUseSeed}
                      id="seed-mode-toggle"
                    />
                    <Label htmlFor="seed-mode-toggle" className="text-[11px] font-medium text-neutral-700 cursor-pointer">
                      Seed
                    </Label>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <span>
                    {useSeed
                      ? "Детерминированный PRNG по выбранному seed"
                      : "Случайный режим (Math.random)"}
                  </span>
                </TooltipContent>
              </Tooltip>

              {useSeed && (
                <>
                  <input
                    type="number"
                    value={rngSeed}
                    onChange={(e) => setRngSeed(Number(e.target.value) || 1)}
                    className="w-16 h-6 text-xs text-center border border-neutral-300 rounded focus:outline-none focus:border-indigo-500 bg-white font-mono"
                    title="Seed"
                  />
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => generateNewSeed()}
                        className="h-7 w-7 rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      <span>New seed</span>
                    </TooltipContent>
                  </Tooltip>
                </>
              )}
            </div>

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
              <TooltipContent side="top" className="text-xs">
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
              <TooltipContent side="top" className="text-xs">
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
              <TooltipContent side="top" className="text-xs">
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
              <TooltipContent side="top" className="text-xs">
                <span>Debug Mode</span>
              </TooltipContent>
            </Tooltip>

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
});
