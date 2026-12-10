"use client";

import React, { useMemo, useState } from "react";
import { Boxes, BookmarkPlus, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { SubgraphTemplate } from "@tula/shared-types";
import { useStore } from "@/state/store/store";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Card, CardContent } from "@/shared/ui/card";

export const SubgraphTemplatesSection: React.FC = () => {
  const {
    nodes,
    presentation,
    subgraphTemplates,
    ensureDefaultDroneTemplate,
    instantiateTemplate,
    extractGroupAsTemplate,
    removeSubgraphTemplate,
  } = useStore(
    useShallow((s) => ({
      nodes: s.nodes,
      presentation: s.presentation,
      subgraphTemplates: s.subgraphTemplates,
      ensureDefaultDroneTemplate: s.ensureDefaultDroneTemplate,
      instantiateTemplate: s.instantiateTemplate,
      extractGroupAsTemplate: s.extractGroupAsTemplate,
      removeSubgraphTemplate: s.removeSubgraphTemplate,
    }))
  );

  const [addingTemplate, setAddingTemplate] = useState<SubgraphTemplate | null>(null);
  const [prefix, setPrefix] = useState("L1");
  const [title, setTitle] = useState("Дрон L1");
  const [paramValues, setParamValues] = useState<Record<string, number | boolean | string>>({});
  const [externalBindings, setExternalBindings] = useState<Record<string, string>>({});

  const [extractOpen, setExtractOpen] = useState(false);
  const [extractGroupId, setExtractGroupId] = useState("");
  const [extractName, setExtractName] = useState("DroneComponent");
  const [extractVersion, setExtractVersion] = useState("1.0.0");

  const canonicalNodes = useMemo(
    () => nodes.filter((n) => !n.data?.isHiddenInstance && n.type !== "subgraphNode"),
    [nodes]
  );

  const availableGroups = useMemo(
    () => (presentation?.groups ?? []).filter((g) => !g.parentGroupId),
    [presentation]
  );

  const hasDefaultDrone = subgraphTemplates.some((t) => t.id === "tpl_drone_v1");

  const openInstantiateForm = (tpl: SubgraphTemplate) => {
    const defaults: Record<string, number | boolean | string> = {};
    tpl.paramSchema.forEach((p) => {
      defaults[p.key] = p.defaultValue;
    });
    const nextIdx = (presentation?.groups.filter((g) => !g.parentGroupId).length ?? 0) + 1;
    setPrefix(`D${nextIdx}`);
    setTitle(`${tpl.name} #${nextIdx}`);
    setParamValues(defaults);
    setExternalBindings({});
    setAddingTemplate(tpl);
  };

  const handleInstantiateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingTemplate) return;
    const gid = instantiateTemplate({
      templateId: addingTemplate.id,
      instancePrefix: prefix,
      instanceTitle: title,
      paramValues,
      externalBindings,
    });
    if (gid) {
      toast.success(`Создан экземпляр "${title}" (${prefix})`);
      setAddingTemplate(null);
    } else {
      toast.error("Не удалось создать экземпляр шаблона");
    }
  };

  const handleExtractSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedIds = nodes.filter((n) => n.selected && n.type !== "subgraphNode").map((n) => n.id);
    if (!extractGroupId && selectedIds.length === 0) {
      toast.error("Выберите группу или выделите узлы на канвасе");
      return;
    }
    const created = extractGroupAsTemplate({
      groupId: extractGroupId || undefined,
      nodeIds: extractGroupId ? undefined : selectedIds,
      name: extractName,
      version: extractVersion,
    });
    toast.success(`Шаблон "${created.name} v${created.version}" сохранён в библиотеку`);
    setExtractOpen(false);
  };

  return (
    <div className="px-3 pb-3 space-y-2">
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
          <Boxes className="h-3.5 w-3.5 text-indigo-600" />
          <span>Графовые шаблоны</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setExtractOpen((v) => !v)}
          className="h-6 px-2 text-[11px] text-indigo-600 hover:bg-indigo-50"
          title="Сохранить подграф или выделенные узлы как шаблон"
        >
          <BookmarkPlus className="h-3.5 w-3.5 mr-1" />
          Из графа
        </Button>
      </div>

      {!hasDefaultDrone && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            ensureDefaultDroneTemplate();
            toast.success("Добавлен библиотечный шаблон Drone v1.0.0");
          }}
          className="w-full h-7 text-xs border-indigo-200 text-indigo-700 hover:bg-indigo-50"
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Добавить шаблон Drone v1.0
        </Button>
      )}

      {extractOpen && (
        <form onSubmit={handleExtractSubmit} className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-2.5 space-y-2 text-xs">
          <div className="flex items-center justify-between font-semibold text-indigo-900">
            <span>Сохранить как шаблон</span>
            <button type="button" onClick={() => setExtractOpen(false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px]">Источник (группа или выделение)</Label>
            <select
              value={extractGroupId}
              onChange={(e) => setExtractGroupId(e.target.value)}
              className="w-full h-7 rounded border border-input bg-white px-2 text-xs"
            >
              <option value="">Выделенные узлы на канвасе</option>
              {availableGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  Группа: {g.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Input
              value={extractName}
              onChange={(e) => setExtractName(e.target.value)}
              placeholder="Имя шаблона"
              className="h-7 text-xs bg-white"
            />
            <Input
              value={extractVersion}
              onChange={(e) => setExtractVersion(e.target.value)}
              placeholder="1.0.0"
              className="h-7 text-xs bg-white"
            />
          </div>
          <Button type="submit" size="sm" className="w-full h-7 text-xs bg-indigo-600 hover:bg-indigo-700">
            Сохранить шаблон
          </Button>
        </form>
      )}

      {subgraphTemplates.map((tpl) => (
        <Card key={tpl.id} className="border-neutral-200/80 shadow-xs">
          <CardContent className="p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-semibold text-xs text-neutral-900 truncate">{tpl.name}</span>
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-mono text-indigo-700 border border-indigo-100">
                  v{tpl.version}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeSubgraphTemplate(tpl.id)}
                className="text-rose-500 hover:text-rose-700 p-0.5 cursor-pointer"
                title="Удалить шаблон"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
            <div className="text-[11px] text-neutral-500">
              {tpl.nodes.length} примитивов · {tpl.ports.length} портов
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => openInstantiateForm(tpl)}
              className="w-full h-7 text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Экземпляр
            </Button>
          </CardContent>
        </Card>
      ))}

      {addingTemplate && (
        <form onSubmit={handleInstantiateSubmit} className="rounded-lg border border-indigo-300 bg-white p-2.5 shadow-sm space-y-2 text-xs">
          <div className="flex items-center justify-between border-b pb-1.5">
            <span className="font-semibold text-slate-900">
              Новый экземпляр: {addingTemplate.name}
            </span>
            <button type="button" onClick={() => setAddingTemplate(null)} className="text-slate-400 hover:text-slate-700">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div className="space-y-0.5">
              <Label className="text-[10px] text-slate-500">Префикс ID</Label>
              <Input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="h-7 text-xs font-mono" />
            </div>
            <div className="space-y-0.5">
              <Label className="text-[10px] text-slate-500">Название</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-7 text-xs" />
            </div>
          </div>

          {(["class", "behavior", "initial"] as const).map((grpKey) => {
            const fields = addingTemplate.paramSchema.filter((p) => p.group === grpKey);
            if (fields.length === 0) return null;
            const grpLabel =
              grpKey === "class"
                ? "Характеристики класса"
                : grpKey === "behavior"
                  ? "Параметры поведения"
                  : "Начальное состояние";
            return (
              <div key={grpKey} className="space-y-1 border-t pt-1.5">
                <div className="text-[10px] font-semibold uppercase text-slate-500">{grpLabel}</div>
                {fields.map((f) => (
                  <div key={f.key} className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-700 truncate">{f.label}</span>
                    <Input
                      type="number"
                      step="any"
                      value={String(paramValues[f.key] ?? f.defaultValue)}
                      onChange={(e) =>
                        setParamValues((prev) => ({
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

          {addingTemplate.ports.length > 0 && canonicalNodes.length > 0 && (
            <div className="space-y-1 border-t pt-1.5">
              <div className="text-[10px] font-semibold uppercase text-slate-500">Внешние связи</div>
              {addingTemplate.ports.map((port) => (
                <div key={port.id} className="flex items-center justify-between gap-1.5">
                  <span className="text-[11px] text-slate-700 truncate">{port.label}</span>
                  <select
                    value={externalBindings[port.id] ?? ""}
                    onChange={(e) =>
                      setExternalBindings((prev) => ({ ...prev, [port.id]: e.target.value }))
                    }
                    className="w-28 h-6 rounded border border-input bg-white px-1 text-[11px]"
                  >
                    <option value="">Без привязки</option>
                    {canonicalNodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {String(n.data?.name || n.id)}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          <Button type="submit" size="sm" className="w-full h-7 text-xs bg-indigo-600 hover:bg-indigo-700">
            Создать на канвасе
          </Button>
        </form>
      )}
    </div>
  );
};
