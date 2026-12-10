"use client";

import React from "react";
import { Panel } from "@xyflow/react";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { AggregatedEdgeItem } from "@tula/shared-types";
import { useStore } from "@/state/store/store";

interface AggregatedEdgePopoverProps {
  aggregatedEdgesById: Record<string, AggregatedEdgeItem[]>;
}

export const AggregatedEdgePopover: React.FC<AggregatedEdgePopoverProps> = ({
  aggregatedEdgesById,
}) => {
  const selectedAggregatedEdgeId = useStore((s) => s.selectedAggregatedEdgeId);
  const setSelectedAggregatedEdgeId = useStore((s) => s.setSelectedAggregatedEdgeId);
  const jumpToCanonicalNode = useStore((s) => s.jumpToCanonicalNode);

  if (!selectedAggregatedEdgeId) return null;
  const items = aggregatedEdgesById[selectedAggregatedEdgeId];
  if (!items || items.length === 0) return null;

  return (
    <Panel position="top-right" className="z-50 mt-2 mr-2">
      <div className="w-[340px] max-h-[360px] flex flex-col rounded-xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
          <div className="text-xs font-semibold text-slate-900">
            Исходные связи ({items.length})
          </div>
          <button
            type="button"
            onClick={() => setSelectedAggregatedEdgeId(null)}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-y-auto p-2 space-y-1.5">
          {items.map((item, idx) => (
            <div
              key={`${item.edgeId}-${idx}`}
              className="rounded-lg border border-slate-100 bg-slate-50/70 p-2 text-[11px] space-y-1"
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1 font-medium text-slate-800 min-w-0">
                  <span className="truncate">{item.sourceName}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate">{item.targetName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToCanonicalNode(item.sourceId)}
                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 hover:bg-indigo-50 shrink-0 cursor-pointer"
                  title="Перейти к узлу"
                >
                  <span>Перейти</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[10px] text-slate-600">
                <span className="rounded bg-white px-1.5 py-0.5 border border-slate-200">
                  {item.channelKind}
                </span>
                {item.value !== undefined && (
                  <span className="rounded bg-white px-1.5 py-0.5 border border-slate-200">
                    val: {String(item.value)}
                  </span>
                )}
                {item.probability !== undefined && (
                  <span className="rounded bg-amber-50 px-1.5 py-0.5 border border-amber-200 text-amber-800">
                    p: {String(item.probability)}
                  </span>
                )}
                {item.conditionValue && (
                  <span className="rounded bg-purple-50 px-1.5 py-0.5 border border-purple-200 text-purple-800 font-mono">
                    {item.conditionOperator ? `${item.conditionOperator} ` : ""}
                    {item.conditionValue}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
};
