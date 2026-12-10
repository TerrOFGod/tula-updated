"use client";

import React, { useMemo, useState } from "react";
import { Panel } from "@xyflow/react";
import { ArrowDown, ArrowUp, Cable, Merge, Split, X } from "lucide-react";
import { PortDefinition } from "@tula/shared-types";
import { sortBlueprintPorts } from "@tula/shared-utils";
import { useStore } from "@/state/store/store";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

export const PortManagerPopover: React.FC = () => {
  const {
    managingPortsGroupId,
    presentation,
    nodes,
    setManagingPortsGroupId,
    renamePort,
    reorderPort,
    splitPort,
    mergePorts,
  } = useStore(
    useShallow((s) => ({
      managingPortsGroupId: s.managingPortsGroupId,
      presentation: s.presentation,
      nodes: s.nodes,
      setManagingPortsGroupId: s.setManagingPortsGroupId,
      renamePort: s.renamePort,
      reorderPort: s.reorderPort,
      splitPort: s.splitPort,
      mergePorts: s.mergePorts,
    }))
  );

  const [splittingPortId, setSplittingPortId] = useState<string | null>(null);
  const [splitNodeId, setSplitNodeId] = useState("");
  const [splitLabel, setSplitLabel] = useState("");

  const nodeNameMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const n of nodes) {
      m.set(n.id, String(n.data?.name || n.id));
    }
    return m;
  }, [nodes]);

  if (!managingPortsGroupId || !presentation) return null;
  const group = presentation.groups.find((g) => g.id === managingPortsGroupId);
  if (!group) return null;

  const sortedPorts = sortBlueprintPorts(group.ports);

  const handleOpenSplit = (port: PortDefinition) => {
    setSplittingPortId(port.id);
    const candidate = port.internalNodeIds[0] ?? "";
    setSplitNodeId(candidate);
    setSplitLabel(nodeNameMap.get(candidate) ?? candidate);
  };

  const handleConfirmSplit = (portId: string) => {
    if (!splitNodeId) return;
    splitPort(group.id, portId, splitNodeId, splitLabel);
    setSplittingPortId(null);
  };

  const renderPortItem = (port: PortDefinition) => {
    const compatibleMergeTargets = sortedPorts.filter(
      (other) =>
        other.id !== port.id &&
        other.direction === port.direction &&
        other.channelKind === port.channelKind
    );

    return (
      <div key={port.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-2 space-y-1.5">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[10px] font-semibold uppercase text-slate-500">
            {port.direction === "in" ? "IN" : "OUT"} · {port.channelKind}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => reorderPort(group.id, port.id, -1)}
              className="rounded p-0.5 text-slate-500 hover:bg-slate-200 cursor-pointer"
              title="Выше"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => reorderPort(group.id, port.id, 1)}
              className="rounded p-0.5 text-slate-500 hover:bg-slate-200 cursor-pointer"
              title="Ниже"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
            {port.internalNodeIds.length > 1 && (
              <button
                type="button"
                onClick={() => handleOpenSplit(port)}
                className="rounded p-0.5 text-indigo-600 hover:bg-indigo-100 cursor-pointer"
                title="Разделить порт по внутренним узлам"
              >
                <Split className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <Input
          value={port.customLabel ?? port.label}
          onChange={(e) => renamePort(group.id, port.id, e.target.value)}
          placeholder={port.label}
          className="h-7 text-xs bg-white"
        />

        <div className="text-[10px] text-slate-500 truncate">
          Узлы: {port.internalNodeIds.map((id) => nodeNameMap.get(id) ?? id).join(", ") || "—"}
        </div>

        {splittingPortId === port.id && (
          <div className="rounded border border-indigo-200 bg-white p-2 space-y-1.5">
            <div className="text-[10px] font-semibold text-indigo-800">Вынести узел в отдельный пин</div>
            <select
              value={splitNodeId}
              onChange={(e) => {
                setSplitNodeId(e.target.value);
                setSplitLabel(nodeNameMap.get(e.target.value) ?? e.target.value);
              }}
              className="w-full h-6 rounded border border-input bg-white px-1.5 text-[11px]"
            >
              {port.internalNodeIds.map((id) => (
                <option key={id} value={id}>
                  {nodeNameMap.get(id) ?? id}
                </option>
              ))}
            </select>
            <Input
              value={splitLabel}
              onChange={(e) => setSplitLabel(e.target.value)}
              placeholder="Имя нового пина"
              className="h-6 text-xs"
            />
            <div className="flex gap-1">
              <Button type="button" size="sm" onClick={() => handleConfirmSplit(port.id)} className="h-6 text-[11px] flex-1 bg-indigo-600">
                Разделить
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setSplittingPortId(null)} className="h-6 text-[11px]">
                Отмена
              </Button>
            </div>
          </div>
        )}

        {compatibleMergeTargets.length > 0 && (
          <div className="flex items-center gap-1 pt-0.5">
            <Merge className="h-3 w-3 text-slate-400 shrink-0" />
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  mergePorts(group.id, e.target.value, port.id);
                }
              }}
              className="w-full h-6 rounded border border-slate-200 bg-white px-1 text-[10px] text-slate-600"
            >
              <option value="">Объединить с другим портом...</option>
              {compatibleMergeTargets.map((other) => (
                <option key={other.id} value={other.id}>
                  {other.customLabel ?? other.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    );
  };

  return (
    <Panel position="top-right" className="z-50 mt-2 mr-2">
      <div className="w-[340px] max-h-[500px] flex flex-col rounded-xl border border-slate-200 bg-white/95 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Cable className="h-4 w-4 text-indigo-600 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-slate-900">
                Порты: {group.title}
              </div>
              <div className="text-[10px] text-slate-500">
                Переименование, порядок и разделение пинов
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setManagingPortsGroupId(null)}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-y-auto p-2.5 space-y-2">
          {sortedPorts.length === 0 ? (
            <div className="text-xs text-slate-500 text-center py-4">
              У этого блока пока нет внешних портов
            </div>
          ) : (
            sortedPorts.map(renderPortItem)
          )}
        </div>
      </div>
    </Panel>
  );
};
