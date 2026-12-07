"use client";

import React, { memo, useCallback } from "react";
import { Panel } from "@xyflow/react";
import { X, Layers } from "lucide-react";
import { useStore } from "@/state/store/store";
import { useLocale } from "@/shared/i18n/locale-context";

export const ActiveOverlayBanner = memo(function ActiveOverlayBanner() {
  const { locale } = useLocale();
  const isRu = locale === "ru";

  const overlayFlags = useStore((s) => {
    let hasDeadlock = false;
    let hasCluster = false;
    let hasVerifyHighlight = false;
    for (let i = 0; i < s.nodes.length; i++) {
      const d = s.nodes[i].data as Record<string, any> | undefined;
      if (!d) continue;
      if (d.deadlocked) hasDeadlock = true;
      if (d.clusterColor) hasCluster = true;
      if (d.highlighted) hasVerifyHighlight = true;
    }
    const hasSimTrace =
      Object.keys(s.frequencies).length > 0 ||
      Object.keys(s.endProbabilities).length > 0 ||
      s.topKPaths.length > 0;
    const hasAutoVerify = Object.keys(s.autoVerificationResults).length > 0;

    return `${hasDeadlock ? 1 : 0}${hasCluster ? 1 : 0}${hasSimTrace ? 1 : 0}${hasVerifyHighlight ? 1 : 0}${hasAutoVerify ? 1 : 0}`;
  });

  const handleClear = useCallback(() => {
    const s = useStore.getState();
    s.clearSimTraceResults();
    s.clearDeadlockHighlight();
    s.clearLouvainClustering();
    s.clearVerificationHighlight();
    s.clearAutoVerificationResults();
  }, []);

  if (overlayFlags === "00000") return null;

  const activeLabels: string[] = [];
  if (overlayFlags[0] === "1") activeLabels.push(isRu ? "Дедлоки" : "Deadlocks");
  if (overlayFlags[1] === "1") activeLabels.push(isRu ? "Кластеры" : "Clusters");
  if (overlayFlags[2] === "1") activeLabels.push("SimTrace");
  if (overlayFlags[3] === "1" || overlayFlags[4] === "1") {
    activeLabels.push(isRu ? "Верификация" : "Verification");
  }

  return (
    <Panel position="top-center" className="z-40 mt-2">
      <div className="flex items-center gap-2 rounded-full border border-indigo-200 bg-white/95 px-3 py-1 text-xs shadow-sm backdrop-blur-sm">
        <Layers className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
        <span className="font-medium text-slate-700">
          {isRu ? "Активный слой:" : "Overlay:"}{" "}
          <span className="text-indigo-700 font-semibold">{activeLabels.join(" · ")}</span>
        </span>
        <button
          type="button"
          onClick={handleClear}
          className="ml-1 inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition-colors"
        >
          <X className="w-3 h-3" />
          <span>{isRu ? "Сбросить" : "Clear"}</span>
        </button>
      </div>
    </Panel>
  );
});
