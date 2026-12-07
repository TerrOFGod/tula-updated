"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useReactFlow } from "@xyflow/react";
import { useShallow } from "zustand/react/shallow";
import { Archive, Check, Crosshair, Download, Layers, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";
import { Label } from "@/shared/ui/label";
import { ScrollArea } from "@/shared/ui/scroll-area";
import { useStore } from "@/state/store/store";
import { useLocale } from "@/shared/i18n/locale-context";
import { cn } from "@/shared/utils";
import { detectGraphIslands, type GraphIsland } from "./detect-islands";
import { buildGraphSvg, type SvgBackgroundMode } from "./export-svg";
import { createZipBlob } from "./zip-builder";

interface SvgExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ExportScopeMode = "islands" | "selected" | "full";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)",
  backgroundSize: "14px 14px",
  backgroundPosition: "0 0, 0 7px, 7px -7px, -7px 0",
  backgroundColor: "#ffffff",
};

export const SvgExportDialog: React.FC<SvgExportDialogProps> = ({ open, onOpenChange }) => {
  const { locale } = useLocale();
  const isRu = locale === "ru";
  const { fitBounds } = useReactFlow();

  const {
    nodes,
    edges,
    parameters,
    resolvedEdgeValues,
    frequencies,
    endProbabilities,
    topKPaths,
  } = useStore(
    useShallow((s) => ({
      nodes: s.nodes,
      edges: s.edges,
      parameters: s.parameters,
      resolvedEdgeValues: s.resolvedEdgeValues,
      frequencies: s.frequencies,
      endProbabilities: s.endProbabilities,
      topKPaths: s.topKPaths,
    }))
  );

  const hasActiveOverlays = useMemo(() => {
    return (
      Object.keys(frequencies).length > 0 ||
      Object.keys(endProbabilities).length > 0 ||
      topKPaths.length > 0 ||
      nodes.some((n) => Boolean(n.data?.deadlocked || n.data?.clusterColor || n.data?.highlighted))
    );
  }, [frequencies, endProbabilities, topKPaths, nodes]);

  const selectedNodeIds = useMemo(() => {
    const ids = new Set<string>();
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.selected && !n.data?.hidden) ids.add(n.id);
    }
    return ids;
  }, [nodes]);

  const [scopeMode, setScopeMode] = useState<ExportScopeMode>("islands");
  const [background, setBackground] = useState<SvgBackgroundMode>("transparent");
  const [padding, setPadding] = useState<number>(28);
  const [includeOverlays, setIncludeOverlays] = useState<boolean>(hasActiveOverlays);

  const islands = useMemo(() => {
    if (!open) return [];
    return detectGraphIslands(nodes, edges);
  }, [open, nodes, edges]);

  const [activeIslandIdx, setActiveIslandIdx] = useState<number>(0);

  const effectiveScope: ExportScopeMode =
    scopeMode === "selected" && selectedNodeIds.size === 0 ? "islands" : scopeMode;

  const previewSvgResult = useMemo(() => {
    if (!open) return null;

    if (effectiveScope === "full") {
      return buildGraphSvg({
        nodes,
        edges,
        parameters,
        resolvedEdgeValues,
        frequencies,
        endProbabilities,
        topKPaths,
        background,
        padding,
        includeOverlays,
      });
    }

    if (effectiveScope === "selected") {
      return buildGraphSvg({
        nodes,
        edges,
        nodeIds: selectedNodeIds,
        parameters,
        resolvedEdgeValues,
        frequencies,
        endProbabilities,
        topKPaths,
        background,
        padding,
        includeOverlays,
      });
    }

    const island = islands[activeIslandIdx] ?? islands[0];
    if (!island) return null;
    return buildGraphSvg({
      nodes,
      edges,
      nodeIds: island.nodeIds,
      edgeIds: island.edgeIds,
      parameters,
      resolvedEdgeValues,
      frequencies,
      endProbabilities,
      topKPaths,
      background,
      padding,
      includeOverlays,
    });
  }, [
    open,
    effectiveScope,
    nodes,
    edges,
    selectedNodeIds,
    islands,
    activeIslandIdx,
    parameters,
    resolvedEdgeValues,
    frequencies,
    endProbabilities,
    topKPaths,
    background,
    padding,
    includeOverlays,
  ]);

  const previewDataUri = useMemo(() => {
    if (!previewSvgResult) return "";
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewSvgResult.svg)}`;
  }, [previewSvgResult]);

  const handleDownloadIsland = useCallback(
    (island: GraphIsland) => {
      const res = buildGraphSvg({
        nodes,
        edges,
        nodeIds: island.nodeIds,
        edgeIds: island.edgeIds,
        parameters,
        resolvedEdgeValues,
        frequencies,
        endProbabilities,
        topKPaths,
        background,
        padding,
        includeOverlays,
      });
      triggerDownload(new Blob([res.svg], { type: "image/svg+xml;charset=utf-8" }), `${island.slug}.svg`);
    },
    [nodes, edges, parameters, resolvedEdgeValues, frequencies, endProbabilities, topKPaths, background, padding, includeOverlays]
  );

  const handleDownloadCurrent = useCallback(() => {
    if (!previewSvgResult) return;
    const filename =
      effectiveScope === "full"
        ? "graph-full.svg"
        : effectiveScope === "selected"
        ? "graph-selection.svg"
        : `${(islands[activeIslandIdx] ?? islands[0])?.slug ?? "island"}.svg`;
    triggerDownload(new Blob([previewSvgResult.svg], { type: "image/svg+xml;charset=utf-8" }), filename);
  }, [previewSvgResult, effectiveScope, islands, activeIslandIdx]);

  const handleDownloadAllZip = useCallback(() => {
    if (islands.length === 0) return;
    const entries = islands.map((island) => {
      const res = buildGraphSvg({
        nodes,
        edges,
        nodeIds: island.nodeIds,
        edgeIds: island.edgeIds,
        parameters,
        resolvedEdgeValues,
        frequencies,
        endProbabilities,
        topKPaths,
        background,
        padding,
        includeOverlays,
      });
      return { name: `${island.slug}.svg`, content: res.svg };
    });
    const zipBlob = createZipBlob(entries);
    triggerDownload(zipBlob, `graph-islands-svg.zip`);
  }, [islands, nodes, edges, parameters, resolvedEdgeValues, frequencies, endProbabilities, topKPaths, background, padding, includeOverlays]);

  const handleFocusIsland = useCallback(
    (island: GraphIsland) => {
      fitBounds(
        {
          x: island.bounds.minX - 24,
          y: island.bounds.minY - 24,
          width: island.bounds.width + 48,
          height: island.bounds.height + 48,
        },
        { duration: 500, padding: 0.15 }
      );
    },
    [fitBounds]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col gap-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>
              {isRu ? "Экспорт векторных SVG для публикаций" : "Publication Vector SVG Export"}
            </span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            {isRu
              ? "Автоматически выделяет независимые островки графа в чистый векторный SVG (без HTML/сетки), готовый для статей, LaTeX, Illustrator и Figma."
              : "Automatically extracts weakly connected graph islands into clean native vector SVGs (no background grid, no foreignObject) ready for papers, LaTeX, and Illustrator."}
          </DialogDescription>
        </DialogHeader>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs">
          {/* Scope Selector */}
          <div className="flex items-center gap-1 rounded-md bg-white border border-slate-200 p-0.5">
            <button
              type="button"
              onClick={() => setScopeMode("islands")}
              className={cn(
                "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                effectiveScope === "islands"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {isRu ? `Островки (${islands.length})` : `Islands (${islands.length})`}
            </button>
            <button
              type="button"
              disabled={selectedNodeIds.size === 0}
              onClick={() => setScopeMode("selected")}
              className={cn(
                "px-2.5 py-1 rounded text-xs font-medium transition-colors disabled:opacity-40",
                effectiveScope === "selected"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {isRu ? `Выделенное (${selectedNodeIds.size})` : `Selected (${selectedNodeIds.size})`}
            </button>
            <button
              type="button"
              onClick={() => setScopeMode("full")}
              className={cn(
                "px-2.5 py-1 rounded text-xs font-medium transition-colors",
                effectiveScope === "full"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {isRu ? "Весь граф" : "Full graph"}
            </button>
          </div>

          {/* Background Mode */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">{isRu ? "Фон:" : "Background:"}</span>
            <div className="flex items-center gap-1 rounded-md bg-white border border-slate-200 p-0.5">
              <button
                type="button"
                onClick={() => setBackground("transparent")}
                className={cn(
                  "px-2 py-1 rounded text-xs font-medium transition-colors",
                  background === "transparent"
                    ? "bg-slate-800 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {isRu ? "Прозрачный" : "Transparent"}
              </button>
              <button
                type="button"
                onClick={() => setBackground("white")}
                className={cn(
                  "px-2 py-1 rounded text-xs font-medium transition-colors",
                  background === "white"
                    ? "bg-slate-800 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {isRu ? "Белый" : "White"}
              </button>
            </div>
          </div>

          {/* Padding & Overlays */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">{isRu ? "Поля:" : "Padding:"}</span>
              {[16, 28, 48].map((pad) => (
                <button
                  key={pad}
                  type="button"
                  onClick={() => setPadding(pad)}
                  className={cn(
                    "px-1.5 py-0.5 rounded border text-[11px] font-mono",
                    padding === pad
                      ? "bg-indigo-50 border-indigo-400 text-indigo-700 font-semibold"
                      : "bg-white border-slate-200 text-slate-600"
                  )}
                >
                  {pad}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <Switch
                id="svg-include-overlays"
                checked={includeOverlays}
                onCheckedChange={setIncludeOverlays}
              />
              <Label htmlFor="svg-include-overlays" className="text-xs cursor-pointer flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span>{isRu ? "Аналитика" : "Overlays"}</span>
              </Label>
            </div>
          </div>
        </div>

        {/* Main Body: Island List + Live Vector Preview */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 min-h-[340px] flex-1 overflow-hidden">
          {effectiveScope === "islands" && (
            <div className="md:col-span-5 border border-slate-200 rounded-lg overflow-hidden flex flex-col bg-white">
              <div className="px-3 py-2 border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-600 flex items-center justify-between">
                <span>{isRu ? "Найденные островки" : "Detected Islands"}</span>
                <span className="font-mono text-slate-400">{islands.length}</span>
              </div>
              <ScrollArea className="h-[320px] p-2">
                {islands.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-10">
                    {isRu ? "Граф пуст" : "Canvas is empty"}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {islands.map((island, idx) => {
                      const isActive = idx === activeIslandIdx;
                      return (
                        <div
                          key={island.id}
                          onClick={() => setActiveIslandIdx(idx)}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-lg border p-2 cursor-pointer transition-colors",
                            isActive
                              ? "border-indigo-400 bg-indigo-50/70"
                              : "border-slate-200 hover:bg-slate-50"
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center justify-center rounded bg-slate-800 text-white font-mono text-[10px] px-1.5 py-0.5">
                                #{String(island.index).padStart(2, "0")}
                              </span>
                              <span className="text-xs font-semibold text-slate-800 truncate">
                                {island.label}
                              </span>
                              {isActive && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono mt-1">
                              {island.nodes.length} nodes · {island.edges.length} edges · {island.bounds.width}×{island.bounds.height}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                              title={isRu ? "Показать на канвасе" : "Focus on canvas"}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFocusIsland(island);
                              }}
                            >
                              <Crosshair className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 text-slate-700 hover:text-indigo-600"
                              title={isRu ? "Скачать SVG островка" : "Download island SVG"}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownloadIsland(island);
                              }}
                            >
                              <Download className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </div>
          )}

          {/* Live SVG Preview */}
          <div
            className={cn(
              "border border-slate-200 rounded-lg overflow-hidden flex flex-col",
              effectiveScope === "islands" ? "md:col-span-7" : "md:col-span-12"
            )}
          >
            <div className="px-3 py-2 border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-600 flex items-center justify-between">
              <span>{isRu ? "Предпросмотр SVG" : "Live Vector Preview"}</span>
              {previewSvgResult && (
                <span className="font-mono text-slate-400">
                  {previewSvgResult.width}×{previewSvgResult.height}px · {previewSvgResult.nodeCount} nodes · {previewSvgResult.edgeCount} edges
                </span>
              )}
            </div>
            <div
              className="flex-1 min-h-[280px] flex items-center justify-center p-4 overflow-auto"
              style={background === "transparent" ? CHECKERBOARD_STYLE : { backgroundColor: "#ffffff" }}
            >
              {previewDataUri ? (
                <img
                  src={previewDataUri}
                  alt="SVG Snapshot Preview"
                  className="max-w-full max-h-[300px] object-contain select-none"
                />
              ) : (
                <span className="text-xs text-slate-400">
                  {isRu ? "Нет элементов для экспорта" : "No elements to preview"}
                </span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="text-[11px] text-slate-500">
            {isRu
              ? "Пересекающиеся на канвасе островки строго изолируются при экспорте."
              : "Overlapping canvas islands are strictly isolated by component membership."}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!previewSvgResult}
              onClick={handleDownloadCurrent}
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              {isRu ? "Скачать текущий .svg" : "Download current .svg"}
            </Button>
            {islands.length > 0 && (
              <Button
                type="button"
                size="sm"
                onClick={handleDownloadAllZip}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Archive className="w-3.5 h-3.5 mr-1.5" />
                {isRu ? `Скачать все островки (.zip)` : `Download all islands (.zip)`}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
