"use client";

import React, { memo, useState } from "react";
import { Panel } from "@xyflow/react";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { nodeConfig } from "@/shared/config/node-config";
import { useLocale } from "@/shared/i18n/locale-context";
import { cn } from "@/shared/utils";

const CORE_NODE_LEGEND = [
  { key: "source", en: "Source — creates resources", ru: "Источник — создаёт ресурсы" },
  { key: "pool", en: "Pool — stores resource count", ru: "Пул — хранит ресурсы" },
  { key: "consumer", en: "Consumer — spends resources", ru: "Потребитель — тратит ресурсы" },
  { key: "converter", en: "Converter — transforms items", ru: "Конвертер — преобразует" },
  { key: "gate", en: "Gate — branches / routes flow", ru: "Вентиль — ветвление потока" },
  { key: "delay", en: "Delay — holds N turns", ru: "Задержка — держит N ходов" },
  { key: "trigger", en: "Trigger — fires on event", ru: "Триггер — срабатывает от события" },
  { key: "end", en: "End — terminal state", ru: "Финал — конечное состояние" },
  { key: "reference", en: "Reference — linked pool alias", ru: "Ссылка — зеркало пула" },
] as const;

export const CanvasLegend = memo(function CanvasLegend() {
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  const isRu = locale === "ru";

  return (
    <Panel position="bottom-right" className="z-40 m-2 mr-14">
      <div className="rounded-lg border border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm text-slate-700">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium hover:bg-slate-50 rounded-lg transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>{isRu ? "Легенда" : "Legend"}</span>
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>

        {open && (
          <div className="border-t border-slate-100 p-2.5 w-64 space-y-2.5 text-[11px]">
            <div>
              <div className="font-semibold text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                {isRu ? "Узлы" : "Nodes"}
              </div>
              <div className="space-y-1">
                {CORE_NODE_LEGEND.map((item) => {
                  const cfg = nodeConfig[item.key];
                  return (
                    <div key={item.key} className="flex items-center gap-2">
                      <span
                        className={cn(
                          "w-2.5 h-2.5 rounded-sm shrink-0 border",
                          item.key === "reference" ? "border-dashed border-blue-500 bg-blue-50" : "border-black/10"
                        )}
                        style={
                          item.key === "reference"
                            ? undefined
                            : { backgroundColor: cfg?.accentColor || cfg?.color || "#64748b" }
                        }
                      />
                      <span className="truncate text-slate-700">
                        {isRu ? item.ru : item.en}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2">
              <div className="font-semibold text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                {isRu ? "Связи и стрелки" : "Edges & Arrows"}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-slate-600 shrink-0 relative">
                    <span className="absolute -right-0.5 -top-1 border-l-4 border-l-slate-600 border-y-4 border-y-transparent" />
                  </span>
                  <span>{isRu ? "Ресурс (сплошная + треугольник)" : "Resource flow (solid + arrow)"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 border-t-2 border-dashed border-indigo-600 shrink-0" />
                  <span>{isRu ? "Триггер ⚡ (пунктир + шеврон)" : "State trigger ⚡ (dashed)"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-6 border-t-2 border-dotted border-amber-600 shrink-0" />
                  <span>{isRu ? "Модификатор (точки + ромб)" : "Modifier (dotted + diamond)"}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2">
              <div className="font-semibold text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                {isRu ? "Режимы наложения" : "Analytical Overlays"}
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-600" />{isRu ? "Дедлок / Топ-1" : "Deadlock / Top-1"}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" />{isRu ? "Топ-2..3 путь" : "Top-2..3 path"}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-600" />{isRu ? "SimTrace % / ВЕР" : "SimTrace % / PASS"}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-600" />{isRu ? "Кластеры" : "Clusters"}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
});
