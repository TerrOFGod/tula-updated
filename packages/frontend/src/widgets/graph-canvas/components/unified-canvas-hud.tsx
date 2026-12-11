"use client";

import { Panel } from "@xyflow/react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Bug,
  Check,
  ChevronUp,
  Crosshair,
  Eraser,
  FastForward,
  Hand,
  Layers,
  LayoutGrid,
  Play,
  RotateCcw,
  Settings2,
  Shuffle,
  SkipForward,
  Square,
  StepForward,
  Wand2,
} from "lucide-react";
import { useSimulation } from "@/features/simulation/hooks/use-simulation";
import { useAutoLayout } from "../hooks/use-auto-layout";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";
import { Label } from "@/shared/ui/label";
import { useStore } from "@/state/store/store";
import { cn } from "@/shared/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/tooltip";
import { useLocale } from "@/shared/i18n/locale-context";
import { inferDefaultTickBoundary, resolveTickPoolId } from "@tula/simulation-engine";
import { SimNode } from "@tula/shared-types";
import { SUBGRAPH_NODE_PREFIX } from "@tula/shared-utils";

type StepMode = "tick" | "component" | "micro" | "session";
type OpenMenu = "view" | "step" | "settings" | null;

interface UnifiedCanvasHudProps {
  canvasMode: "pan" | "select" | "eraser";
  setCanvasMode: (mode: "pan" | "select" | "eraser") => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  focusMode?: boolean;
  onToggleFocusMode?: () => void;
  layoutDir?: "RIGHT" | "DOWN";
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
  layoutDir = "RIGHT",
  onToggleLayoutDir,
  className,
}: UnifiedCanvasHudProps) {
  const {
    start,
    stop,
    step,
    stepComponent,
    stepLogicalTick,
    runSession,
    reset,
    isRunning,
    isAnimating,
  } = useSimulation();
  const { applyLayout } = useAutoLayout();
  const { locale, t } = useLocale();
  const isRu = locale === "ru";

  const isDebugMode = useStore((state) => state.isDebugMode);
  const setIsDebugMode = useStore((state) => state.setIsDebugMode);
  const microStepCount = useStore((state) => state.microStepCount);
  const logicalTickCount = useStore((state) => state.logicalTickCount);
  const sessionTargetTicks = useStore((state) => state.sessionTargetTicks);
  const setSessionTargetTicks = useStore((state) => state.setSessionTargetTicks);
  const animationSpeed = useStore((state) => state.animationSpeed);
  const setAnimationSpeed = useStore((state) => state.setAnimationSpeed);
  const showFlowHeatmap = useStore((state) => state.showFlowHeatmap);
  const setShowFlowHeatmap = useStore((state) => state.setShowFlowHeatmap);
  const useSeed = useStore((state) => state.useSeed);
  const setUseSeed = useStore((state) => state.setUseSeed);
  const rngSeed = useStore((state) => state.rngSeed);
  const setRngSeed = useStore((state) => state.setRngSeed);
  const generateNewSeed = useStore((state) => state.generateNewSeed);
  const nodes = useStore((state) => state.nodes);
  const presentation = useStore((state) => state.presentation);
  const setTickBoundary = useStore((state) => state.setTickBoundary);

  const {
    simNodes,
    poolOptions,
    nodeOptions,
    autoBoundary,
    activeTickPoolId,
    activeTickPoolLabel,
    schemeTickValue,
  } = useMemo(() => {
    const canonical = nodes.filter(
      (n) =>
        !n.data?.isHiddenInstance &&
        n.type !== "subgraphNode" &&
        !n.id.startsWith(SUBGRAPH_NODE_PREFIX)
    );
    const mapped: SimNode[] = canonical.map((n) => {
      const rawStruct = n.data?.struct;
      const normType =
        typeof rawStruct === "string" && rawStruct.trim()
          ? rawStruct.toLowerCase()
          : String(n.type ?? "").toLowerCase().replace(/node$/, "");
      return {
        id: n.id,
        type: normType,
        data: (n.data ?? {}) as Record<string, unknown>,
      };
    });

    const formatNodeLabel = (n: SimNode) => {
      const rawName = typeof n.data?.name === "string" ? n.data.name.trim() : "";
      const rawLabel = typeof n.data?.label === "string" ? n.data.label.trim() : "";
      return rawName || (rawLabel && rawLabel !== n.id ? `${rawLabel} (${n.id})` : n.id);
    };

    const pools = mapped
      .filter((n) => n.type === "pool")
      .map((n) => ({ id: n.id, label: formatNodeLabel(n) }))
      .sort((a, b) => a.label.localeCompare(b.label));

    const allNodes = mapped
      .map((n) => ({ id: n.id, label: `${formatNodeLabel(n)} [${n.type}]` }))
      .sort((a, b) => a.label.localeCompare(b.label));

    const autoBnd = inferDefaultTickBoundary(mapped);
    const effBnd = presentation?.tickBoundary ?? autoBnd;
    const poolId =
      effBnd.mode === "pool_increment" ? resolveTickPoolId(mapped, effBnd) : undefined;
    const poolNode = poolId ? mapped.find((n) => n.id === poolId) : undefined;
    const poolVal = poolNode
      ? Number(poolNode.data?.value ?? poolNode.data?.initialValue ?? 0)
      : undefined;

    return {
      simNodes: mapped,
      poolOptions: pools,
      nodeOptions: allNodes,
      autoBoundary: autoBnd,
      activeTickPoolId: poolId,
      activeTickPoolLabel: poolNode ? formatNodeLabel(poolNode) : undefined,
      schemeTickValue: Number.isFinite(poolVal) ? poolVal : undefined,
    };
  }, [nodes, presentation?.tickBoundary]);

  const customBoundary = presentation?.tickBoundary;
  const boundaryModeValue: "auto" | "pool_increment" | "node_complete" = !customBoundary
    ? "auto"
    : customBoundary.mode === "pool_increment"
      ? "pool_increment"
      : "node_complete";

  const handleBoundaryModeChange = (nextMode: "auto" | "pool_increment" | "node_complete") => {
    if (nextMode === "auto") {
      setTickBoundary(undefined);
      return;
    }
    if (nextMode === "pool_increment") {
      const defaultPoolId =
        activeTickPoolId ||
        autoBoundary.tickPoolId ||
        poolOptions[0]?.id ||
        "";
      if (!defaultPoolId) return;
      setTickBoundary({
        mode: "pool_increment",
        tickPoolId: defaultPoolId,
        maxMicroStepsPerTick: customBoundary?.maxMicroStepsPerTick ?? 500,
      });
      return;
    }
    const defaultMarkerId =
      customBoundary?.markerNodeId ||
      autoBoundary.markerNodeId ||
      nodeOptions[0]?.id ||
      "";
    const matchedNode = simNodes.find((n) => n.id === defaultMarkerId);
    const markerName =
      typeof matchedNode?.data?.name === "string" && matchedNode.data.name.trim()
        ? matchedNode.data.name.trim()
        : defaultMarkerId;
    setTickBoundary({
      mode: "node_complete",
      markerNodeId: defaultMarkerId || undefined,
      markerNodeName: markerName || undefined,
      maxMicroStepsPerTick: customBoundary?.maxMicroStepsPerTick ?? 500,
    });
  };

  const [stepMode, setStepMode] = useState<StepMode>("tick");
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const executeStepAction = useCallback(
    (modeToRun: StepMode = stepMode) => {
      if (isRunning || isAnimating) return;
      if (modeToRun === "micro") {
        step("micro");
      } else if (modeToRun === "component") {
        stepComponent();
      } else if (modeToRun === "session") {
        runSession();
      } else {
        stepLogicalTick();
      }
    },
    [stepMode, isRunning, isAnimating, step, stepComponent, runSession, stepLogicalTick]
  );

  // Global hotkeys (disabled inside inputs or with modifier keys)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
      }

      if (e.key === "1") {
        setCanvasMode("pan");
      } else if (e.key === "2") {
        setCanvasMode("select");
      } else if (e.key === "3") {
        setCanvasMode("eraser");
      } else if (e.code === "Space") {
        e.preventDefault();
        if (isRunning) stop();
        else start(stepMode);
      } else if (e.key === "n" || e.key === "N") {
        executeStepAction();
      } else if (e.key === "r" || e.key === "R") {
        if (!isAnimating) reset();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setCanvasMode, isRunning, isAnimating, stepMode, start, stop, executeStepAction, reset]);

  const stepOptions: Array<{
    id: StepMode;
    label: string;
    shortLabel: string;
    desc: string;
    Icon: typeof FastForward;
  }> = [
    {
      id: "tick",
      label: isRu ? "Игровой такт" : "Logical Tick",
      shortLabel: isRu ? "Такт" : "Tick",
      desc: isRu ? "Выполнить до завершения игрового цикла" : "Advance one full game tick",
      Icon: FastForward,
    },
    {
      id: "component",
      label: isRu ? "Шаг компонента" : "Step Component",
      shortLabel: isRu ? "Блок" : "Block",
      desc: isRu ? "До завершения текущего блока/агента" : "Step until leaving component",
      Icon: Layers,
    },
    {
      id: "micro",
      label: isRu ? "Микрошаг" : "Micro Step",
      shortLabel: isRu ? "Микро" : "Micro",
      desc: isRu ? "Одна штатная операция движка" : "Single engine operation",
      Icon: StepForward,
    },
    {
      id: "session",
      label: isRu ? `Сессия (×${sessionTargetTicks})` : `Session (×${sessionTargetTicks})`,
      shortLabel: isRu ? `×${sessionTargetTicks}` : `×${sessionTargetTicks}`,
      desc: isRu ? "Прогон до N тактов или финала" : "Run N ticks or until end",
      Icon: SkipForward,
    },
  ];

  const activeStepOption = stepOptions.find((o) => o.id === stepMode) ?? stepOptions[0];
  const ActiveStepIcon = activeStepOption.Icon;

  return (
    <Panel position="bottom-center" className={cn("z-50 mb-3", className)}>
      <div
        ref={containerRef}
        data-testid="canvas-hud"
        className="flex items-center gap-2.5 max-w-[96vw]"
      >
        {/* ISLAND A: Canvas Cursor Tools & View / Auto-Layout */}
        <div className="flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/85 px-1.5 py-1 shadow-[0_8px_28px_rgb(0,0,0,0.07)] backdrop-blur-md">
          {/* Icon-only Cursor Mode Switcher */}
          <div className="flex items-center gap-0.5 rounded-full bg-slate-100/90 p-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setCanvasMode("pan")}
                  className={cn(
                    "h-7 w-7 rounded-full cursor-pointer",
                    canvasMode === "pan"
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Hand className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{t("pan")} (1)</span>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setCanvasMode("select")}
                  className={cn(
                    "h-7 w-7 rounded-full cursor-pointer",
                    canvasMode === "select"
                      ? "bg-white text-amber-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <span className="block h-3.5 w-3.5 rounded-[2px] border-[1.6px] border-dashed border-current" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{t("select")} (2)</span>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setCanvasMode("eraser")}
                  className={cn(
                    "h-7 w-7 rounded-full cursor-pointer",
                    canvasMode === "eraser"
                      ? "bg-white text-rose-600 shadow-xs animate-pulse"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Eraser className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{t("eraser")} (3)</span>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="h-5 w-px bg-slate-200 mx-0.5" />

          {/* Split View & Auto-Layout Control */}
          <div className="relative flex items-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => applyLayout(layoutDir)}
                  className="h-7 w-7 rounded-l-full hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>
                  {isRu
                    ? `Авто-раскладка (${layoutDir === "RIGHT" ? "слева направо" : "сверху вниз"})`
                    : `Auto-Layout (${layoutDir === "RIGHT" ? "Left → Right" : "Top → Bottom"})`}
                </span>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "view" ? null : "view")}
                  className={cn(
                    "relative inline-flex h-7 w-5 items-center justify-center rounded-r-full text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer transition-colors",
                    openMenu === "view" && "bg-indigo-50 text-indigo-700"
                  )}
                >
                  <ChevronUp className="h-3 w-3" />
                  {(showGrid || focusMode) && (
                    <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-indigo-600" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{isRu ? "Вид и направление раскладки" : "View & layout options"}</span>
              </TooltipContent>
            </Tooltip>

            {openMenu === "view" && (
              <div className="absolute bottom-full left-0 mb-2.5 z-50 w-56 rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-xl backdrop-blur-md space-y-2.5 text-xs">
                <div className="text-[11px] font-semibold text-slate-700">
                  {isRu ? "Направление раскладки" : "Layout Direction"}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (layoutDir !== "RIGHT") onToggleLayoutDir?.();
                    }}
                    className={cn(
                      "flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-medium cursor-pointer transition-colors",
                      layoutDir === "RIGHT"
                        ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <ArrowRight className="h-3 w-3" />
                    <span>{isRu ? "Вправо" : "Right"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (layoutDir !== "DOWN") onToggleLayoutDir?.();
                    }}
                    className={cn(
                      "flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-medium cursor-pointer transition-colors",
                      layoutDir === "DOWN"
                        ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <ArrowDown className="h-3 w-3" />
                    <span>{isRu ? "Вниз" : "Down"}</span>
                  </button>
                </div>

                {(onToggleGrid || onToggleFocusMode) && (
                  <div className="border-t border-slate-100 pt-2 space-y-2">
                    {onToggleGrid && (
                      <div className="flex items-center justify-between gap-2">
                        <Label
                          htmlFor="hud-grid-toggle"
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          <LayoutGrid className="h-3.5 w-3.5 text-slate-500" />
                          <span>{isRu ? "Сетка фона" : "Background grid"}</span>
                        </Label>
                        <Switch
                          id="hud-grid-toggle"
                          checked={showGrid}
                          onCheckedChange={onToggleGrid}
                        />
                      </div>
                    )}
                    {onToggleFocusMode && (
                      <div className="flex items-center justify-between gap-2">
                        <Label
                          htmlFor="hud-focus-toggle"
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          <Crosshair className="h-3.5 w-3.5 text-slate-500" />
                          <span>{isRu ? "Фокус 1-hop" : "1-hop focus"}</span>
                        </Label>
                        <Switch
                          id="hud-focus-toggle"
                          checked={focusMode}
                          onCheckedChange={onToggleFocusMode}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ISLAND B: Simulation Player, Split Step, Counter & Settings Popover */}
        <div className="flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-2 py-1 shadow-[0_8px_28px_rgb(0,0,0,0.07)] backdrop-blur-md">
          {/* Play / Stop Unified Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => (isRunning ? stop() : start(stepMode))}
                className={cn(
                  "h-7 w-7 rounded-full cursor-pointer transition-colors",
                  isRunning
                    ? "bg-rose-500 text-white hover:bg-rose-600"
                    : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                )}
              >
                {isRunning ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              <span>
                {isRunning
                  ? `${t("stopSimulation")} (Space)`
                  : `${t("startContinuous")}: ${activeStepOption.shortLabel} (Space)`}
              </span>
            </TooltipContent>
          </Tooltip>

          {/* Split Step Control */}
          <div className="relative flex items-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => executeStepAction()}
                  disabled={isRunning || isAnimating}
                  className="inline-flex h-7 items-center gap-1 rounded-l-full bg-indigo-50/90 px-2.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <ActiveStepIcon className="h-3.5 w-3.5" />
                  <span>{activeStepOption.shortLabel}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{activeStepOption.label} (N)</span>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === "step" ? null : "step")}
                  disabled={isRunning || isAnimating}
                  className={cn(
                    "inline-flex h-7 w-5 items-center justify-center rounded-r-full border-l border-indigo-200/70 bg-indigo-50/90 text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 cursor-pointer transition-colors",
                    openMenu === "step" && "bg-indigo-100"
                  )}
                >
                  <ChevronUp className="h-3 w-3" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>{isRu ? "Выбрать режим шага" : "Choose step mode"}</span>
              </TooltipContent>
            </Tooltip>

            {openMenu === "step" && (
              <div className="absolute bottom-full left-0 mb-2.5 z-50 w-60 rounded-xl border border-slate-200 bg-white/95 p-1.5 shadow-xl backdrop-blur-md space-y-1 text-xs">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {isRu ? "Режим шагания (N)" : "Step Mode (N)"}
                </div>
                {stepOptions.map((opt) => {
                  const Icon = opt.Icon;
                  const active = opt.id === stepMode;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStepMode(opt.id);
                        setOpenMenu(null);
                      }}
                      className={cn(
                        "flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors cursor-pointer",
                        active ? "bg-indigo-50 text-indigo-800" : "hover:bg-slate-100/80 text-slate-700"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 mt-0.5 shrink-0 text-indigo-600" />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium leading-tight">{opt.label}</div>
                        <div className="text-[10px] text-slate-500 leading-tight">{opt.desc}</div>
                      </div>
                      {active && <Check className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reset Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={reset}
                disabled={isAnimating}
                className="h-7 w-7 rounded-full text-slate-600 hover:bg-amber-50 hover:text-amber-600 disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              <span>{t("resetSimulation")} (R)</span>
            </TooltipContent>
          </Tooltip>

          <div className="h-5 w-px bg-slate-200 mx-0.5" />

          {/* Compact Status + Tick Counter */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 rounded-full bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-700 whitespace-nowrap cursor-default">
                <span className="relative flex h-2 w-2">
                  {isRunning && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={cn(
                      "relative inline-flex rounded-full h-2 w-2",
                      isRunning ? "bg-emerald-500" : "bg-slate-300"
                    )}
                  />
                </span>
                <span className="text-indigo-700 font-semibold font-mono">
                  Tick {schemeTickValue ?? logicalTickCount}
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              <span>
                Step: {microStepCount} · Tick: {schemeTickValue ?? logicalTickCount}
                {activeTickPoolLabel ? ` (${activeTickPoolLabel})` : ""}
              </span>
            </TooltipContent>
          </Tooltip>

          {/* Active Setting Badges (visible only when Speed != 1x, Seed, or Debug enabled) */}
          {animationSpeed !== "1x" && (
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "settings" ? null : "settings")}
              title={isRu ? "Скорость анимации (нажмите для изменения)" : "Animation speed"}
              className={cn(
                "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-mono font-semibold cursor-pointer transition-colors",
                animationSpeed === "2x"
                  ? "bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100"
                  : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
              )}
            >
              {animationSpeed === "2x" ? "2×" : isRu ? "Без аним." : "Off"}
            </button>
          )}
          {useSeed && (
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "settings" ? null : "settings")}
              title={isRu ? "Параметры Seed (нажмите для изменения)" : "Seed settings"}
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-mono font-medium text-amber-800 hover:bg-amber-100 cursor-pointer"
            >
              <Shuffle className="h-2.5 w-2.5" />
              <span>{rngSeed}</span>
            </button>
          )}
          {isDebugMode && (
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "settings" ? null : "settings")}
              title="Debug Mode активен"
              className="inline-flex items-center justify-center rounded-full bg-purple-100 border border-purple-200 p-1 text-purple-700 hover:bg-purple-200 cursor-pointer"
            >
              <Bug className="h-3 w-3" />
            </button>
          )}

          {/* Simulation Settings Popover (Session Ticks, Seed, Debug) */}
          <div className="relative">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setOpenMenu(openMenu === "settings" ? null : "settings")}
                  className={cn(
                    "relative h-7 w-7 rounded-full cursor-pointer",
                    openMenu === "settings"
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  )}
                >
                  <Settings2 className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <span>
                  {isRu ? "Параметры симуляции (Такты, Seed, Debug)" : "Simulation settings"}
                </span>
              </TooltipContent>
            </Tooltip>

            {openMenu === "settings" && (
              <div className="absolute bottom-full right-0 mb-2.5 z-50 w-72 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-md space-y-3 text-xs">
                <div className="text-[11px] font-semibold text-slate-800">
                  {isRu ? "Параметры симуляции" : "Simulation Settings"}
                </div>

                {/* Custom Tick Boundary */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="tick-boundary-mode"
                      className="text-xs text-slate-600"
                    >
                      {isRu ? "Граница такта" : "Tick boundary"}
                    </Label>
                    <select
                      id="tick-boundary-mode"
                      value={boundaryModeValue}
                      onChange={(e) =>
                        handleBoundaryModeChange(
                          e.target.value as "auto" | "pool_increment" | "node_complete"
                        )
                      }
                      className="h-7 max-w-[145px] rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="auto">
                        {isRu ? "Авто (по схеме)" : "Auto (from graph)"}
                      </option>
                      <option value="pool_increment" disabled={poolOptions.length === 0}>
                        {isRu ? "Пул-счётчик (+1)" : "Pool counter (+1)"}
                      </option>
                      <option value="node_complete" disabled={nodeOptions.length === 0}>
                        {isRu ? "Завершение узла" : "Node completion"}
                      </option>
                    </select>
                  </div>

                  {boundaryModeValue === "auto" && (
                    <div className="text-[11px] text-slate-500">
                      {autoBoundary.mode === "pool_increment" && autoBoundary.tickPoolId
                        ? isRu
                          ? `Авто: пул ${activeTickPoolLabel ?? autoBoundary.tickPoolId}`
                          : `Auto: pool ${activeTickPoolLabel ?? autoBoundary.tickPoolId}`
                        : autoBoundary.markerNodeId
                          ? isRu
                            ? `Авто: узел ${autoBoundary.markerNodeName ?? autoBoundary.markerNodeId}`
                            : `Auto: node ${autoBoundary.markerNodeName ?? autoBoundary.markerNodeId}`
                          : isRu
                            ? "Авто: завершение волны микрошагов"
                            : "Auto: wave completion"}
                    </div>
                  )}

                  {boundaryModeValue === "pool_increment" && poolOptions.length > 0 && (
                    <select
                      aria-label={isRu ? "Пул такта" : "Tick pool"}
                      value={activeTickPoolId ?? customBoundary?.tickPoolId ?? poolOptions[0].id}
                      onChange={(e) =>
                        setTickBoundary({
                          mode: "pool_increment",
                          tickPoolId: e.target.value,
                          maxMicroStepsPerTick: customBoundary?.maxMicroStepsPerTick ?? 500,
                        })
                      }
                      className="w-full h-7 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                    >
                      {poolOptions.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {boundaryModeValue === "node_complete" && nodeOptions.length > 0 && (
                    <select
                      aria-label={isRu ? "Маркерный узел" : "Marker node"}
                      value={customBoundary?.markerNodeId ?? nodeOptions[0].id}
                      onChange={(e) => {
                        const targetId = e.target.value;
                        const matched = simNodes.find((n) => n.id === targetId);
                        const markerName =
                          typeof matched?.data?.name === "string" && matched.data.name.trim()
                            ? matched.data.name.trim()
                            : targetId;
                        setTickBoundary({
                          mode: "node_complete",
                          markerNodeId: targetId,
                          markerNodeName: markerName,
                          maxMicroStepsPerTick: customBoundary?.maxMicroStepsPerTick ?? 500,
                        });
                      }}
                      className="w-full h-7 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                    >
                      {nodeOptions.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Animation Speed */}
                <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between gap-2">
                  <Label className="text-xs text-slate-600">
                    {isRu ? "Скорость анимации" : "Animation speed"}
                  </Label>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    {(["1x", "2x", "off"] as const).map((spd) => {
                      const active = animationSpeed === spd;
                      const label = spd === "off" ? (isRu ? "Выкл" : "Off") : spd;
                      return (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setAnimationSpeed(spd)}
                          className={cn(
                            "rounded-md px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors",
                            active
                              ? "bg-white text-indigo-700 shadow-xs"
                              : "text-slate-600 hover:text-slate-900"
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Session Target Ticks */}
                <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between gap-2">
                  <Label className="text-xs text-slate-600">
                    {isRu ? "Тактов в сессии" : "Session ticks"}
                  </Label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      value={sessionTargetTicks}
                      onChange={(e) => setSessionTargetTicks(Number(e.target.value) || 10)}
                      className="w-16 h-7 text-xs text-center border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 bg-white font-mono"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={isRunning || isAnimating}
                      onClick={() => {
                        setOpenMenu(null);
                        runSession();
                      }}
                      title={isRu ? "Запустить сессию сейчас" : "Run session now"}
                      className="h-7 w-7 rounded-md text-indigo-600 hover:bg-indigo-50"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Seed Mode */}
                <div className="border-t border-slate-100 pt-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="seed-mode-toggle"
                      className="text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      {isRu ? "Воспроизводимый Seed" : "Seed Mode"}
                    </Label>
                    <Switch
                      id="seed-mode-toggle"
                      checked={useSeed}
                      onCheckedChange={setUseSeed}
                    />
                  </div>
                  {useSeed && (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={rngSeed}
                        onChange={(e) => setRngSeed(Number(e.target.value) || 1)}
                        className="flex-1 h-7 text-xs text-center border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 bg-white font-mono"
                        title="Seed"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => generateNewSeed()}
                        className="h-7 px-2 text-xs gap-1"
                        title="New seed"
                      >
                        <Shuffle className="h-3 w-3" />
                        <span>New</span>
                      </Button>
                    </div>
                  )}
                </div>

                {/* Flow Heatmap */}
                <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between gap-2">
                  <Label
                    htmlFor="flow-heatmap-toggle"
                    className="text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    {isRu ? "Тепловая карта потоков" : "Flow heatmap"}
                  </Label>
                  <Switch
                    id="flow-heatmap-toggle"
                    checked={showFlowHeatmap}
                    onCheckedChange={setShowFlowHeatmap}
                  />
                </div>

                {/* Debug Mode */}
                <div className="border-t border-slate-100 pt-2.5 flex items-center justify-between gap-2">
                  <Label
                    htmlFor="debug-mode-toggle"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <Bug className="h-3.5 w-3.5 text-purple-600" />
                    <span>Debug Mode</span>
                  </Label>
                  <Switch
                    id="debug-mode-toggle"
                    checked={isDebugMode}
                    onCheckedChange={setIsDebugMode}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
});
