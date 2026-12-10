"use client";

import React, { useEffect, useState } from "react";
import { Panel } from "@xyflow/react";
import { Layers, SlidersHorizontal, Unlink, X } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_DRONE_TEMPLATE } from "@tula/shared-utils";
import { useStore } from "@/state/store/store";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

export const SubgraphInstanceInspector: React.FC = () => {
  const {
    inspectingInstanceGroupId,
    presentation,
    subgraphTemplates,
    setInspectingInstanceGroupId,
    reparameterizeInstance,
    detachInstance,
    drillDownGroup,
  } = useStore(
    useShallow((s) => ({
      inspectingInstanceGroupId: s.inspectingInstanceGroupId,
      presentation: s.presentation,
      subgraphTemplates: s.subgraphTemplates,
      setInspectingInstanceGroupId: s.setInspectingInstanceGroupId,
      reparameterizeInstance: s.reparameterizeInstance,
      detachInstance: s.detachInstance,
      drillDownGroup: s.drillDownGroup,
    }))
  );

  const meta = inspectingInstanceGroupId
    ? presentation?.instances?.[inspectingInstanceGroupId]
    : undefined;
  const group = inspectingInstanceGroupId
    ? presentation?.groups.find((g) => g.id === inspectingInstanceGroupId)
    : undefined;
  const template = meta
    ? subgraphTemplates.find((t) => t.id === meta.templateId) ??
      (meta.templateId === DEFAULT_DRONE_TEMPLATE.id ? DEFAULT_DRONE_TEMPLATE : undefined)
    : undefined;

  const [draftValues, setDraftValues] = useState<Record<string, number | boolean | string>>({});

  useEffect(() => {
    if (meta) {
      setDraftValues({ ...meta.paramValues });
    }
  }, [inspectingInstanceGroupId, meta]);

  if (!inspectingInstanceGroupId || !meta || !template) return null;

  const handleApply = () => {
    const ok = reparameterizeInstance(inspectingInstanceGroupId, draftValues);
    if (ok) {
      toast.success("Параметры и связанные переходы согласованно обновлены");
    } else {
      toast.error("Не удалось обновить параметры экземпляра");
    }
  };

  const handleDetach = () => {
    detachInstance(inspectingInstanceGroupId);
    toast.info("Экземпляр откреплён от шаблона для ручного редактирования");
  };

  return (
    <Panel position="top-right" className="z-50 mt-2 mr-2">
      <div className="w-[340px] max-h-[480px] flex flex-col rounded-xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="h-4 w-4 text-indigo-600 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-slate-900">
                {group?.title ?? meta.instancePrefix}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                <span>
                  {template.name} v{meta.templateVersion}
                </span>
                <span>·</span>
                <span className={meta.detached ? "text-amber-600 font-medium" : "text-emerald-600 font-medium"}>
                  {meta.detached ? "Откреплён" : "Связан"}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setInspectingInstanceGroupId(null)}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-y-auto p-3 space-y-3 text-xs">
          {(["class", "behavior", "initial"] as const).map((grpKey) => {
            const fields = template.paramSchema.filter((p) => p.group === grpKey);
            if (fields.length === 0) return null;
            const grpLabel =
              grpKey === "class"
                ? "Характеристики класса"
                : grpKey === "behavior"
                  ? "Параметры поведения"
                  : "Начальное состояние";
            return (
              <div key={grpKey} className="space-y-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {grpLabel}
                </div>
                {fields.map((f) => (
                  <div key={f.key} className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-700 truncate">{f.label}</span>
                    <Input
                      type="number"
                      step="any"
                      disabled={Boolean(meta.detached)}
                      value={String(draftValues[f.key] ?? f.defaultValue)}
                      onChange={(e) =>
                        setDraftValues((prev) => ({
                          ...prev,
                          [f.key]: Number(e.target.value),
                        }))
                      }
                      className="w-20 h-6 text-xs text-right font-mono"
                    />
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-100 p-2.5 flex flex-col gap-1.5 bg-slate-50/70 rounded-b-xl">
          {!meta.detached && (
            <Button
              type="button"
              size="sm"
              onClick={handleApply}
              className="w-full h-7 text-xs bg-indigo-600 hover:bg-indigo-700"
            >
              Применить параметры
            </Button>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                drillDownGroup(inspectingInstanceGroupId);
                setInspectingInstanceGroupId(null);
              }}
              className="h-7 text-xs gap-1"
            >
              <Layers className="h-3 w-3" />
              Примитивы
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={Boolean(meta.detached)}
              onClick={handleDetach}
              className="h-7 text-xs gap-1 text-amber-700 border-amber-200 hover:bg-amber-50"
            >
              <Unlink className="h-3 w-3" />
              Открепить
            </Button>
          </div>
        </div>
      </div>
    </Panel>
  );
};
