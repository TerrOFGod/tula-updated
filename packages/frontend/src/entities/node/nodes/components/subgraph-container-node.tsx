"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Handle, Position, useUpdateNodeInternals } from "@xyflow/react";
import {
  AlertTriangle,
  Cable,
  ChevronRight,
  Layers,
  Maximize2,
  Minimize2,
  Pencil,
  Pin,
  SlidersHorizontal,
} from "lucide-react";
import { EdgeChannelKind, GroupDiagnosticSummary, PortDefinition, SubgraphInstanceMeta } from "@tula/shared-types";
import { buildSparklinePath, GroupStateBadge, GroupStateBadgeTone, sortBlueprintPorts } from "@tula/shared-utils";
import { AnyNode } from "../model/node.types";
import { useStore } from "@/state/store/store";
import { cn } from "@/shared/utils";
import { groupAnimationBus } from "@/features/edges/edge-animation-bus";

interface PoolSummary {
  id: string;
  name: string;
  value: number;
  range?: [number, number];
}

function formatDelta(delta: number): string {
  const rounded = Math.round(delta * 100) / 100;
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}

const PIN_COLOR: Record<EdgeChannelKind, string> = {
  trigger: "#0891b2",
  resource: "#2563eb",
  probabilistic: "#d97706",
  modifier: "#7c3aed",
  implicit_condition: "#9333ea",
};

const BADGE_TONE_STYLE: Record<GroupStateBadgeTone, { pill: string; dot: string }> = {
  neutral: { pill: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-400" },
  info: { pill: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-500" },
  success: { pill: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  warning: { pill: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500" },
  danger: { pill: "bg-rose-100 text-rose-700 border-rose-300", dot: "bg-rose-500 animate-pulse" },
};

const ACCENT_PALETTE: Record<string, { bar: string; iconBg: string; dot: string; label: string }> = {
  indigo: {
    bar: "bg-gradient-to-r from-indigo-50 via-blue-50/50 to-white border-b-indigo-200/80",
    iconBg: "bg-indigo-100 text-indigo-700",
    dot: "bg-indigo-500",
    label: "Индиго",
  },
  cyan: {
    bar: "bg-gradient-to-r from-cyan-50 via-sky-50 to-white border-b-cyan-200/80",
    iconBg: "bg-cyan-100 text-cyan-700",
    dot: "bg-cyan-500",
    label: "Голубой",
  },
  emerald: {
    bar: "bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-b-emerald-200/80",
    iconBg: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500",
    label: "Изумрудный",
  },
  amber: {
    bar: "bg-gradient-to-r from-amber-50 via-orange-50/50 to-white border-b-amber-200/80",
    iconBg: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
    label: "Янтарный",
  },
  rose: {
    bar: "bg-gradient-to-r from-rose-50 via-pink-50/50 to-white border-b-rose-200/80",
    iconBg: "bg-rose-100 text-rose-700",
    dot: "bg-rose-500",
    label: "Розовый",
  },
  violet: {
    bar: "bg-gradient-to-r from-violet-50 via-purple-50/50 to-white border-b-violet-200/80",
    iconBg: "bg-violet-100 text-violet-700",
    dot: "bg-violet-500",
    label: "Фиолетовый",
  },
  slate: {
    bar: "bg-gradient-to-r from-slate-100 via-slate-50 to-white border-b-slate-200",
    iconBg: "bg-slate-200 text-slate-700",
    dot: "bg-slate-500",
    label: "Серый",
  },
};

function getHeaderAccent(groupId: string, accentColor?: string): { bar: string; iconBg: string } {
  if (accentColor && ACCENT_PALETTE[accentColor]) {
    return ACCENT_PALETTE[accentColor];
  }
  if (groupId.includes("station")) return ACCENT_PALETTE.cyan;
  if (groupId.includes("economy")) return ACCENT_PALETTE.emerald;
  if (groupId.includes("session")) return ACCENT_PALETTE.slate;
  return ACCENT_PALETTE.indigo;
}

const BlueprintPinShape: React.FC<{
  kind: EdgeChannelKind;
  connected: boolean;
  color?: string;
}> = ({ kind, connected, color }) => {
  const stroke = color ?? PIN_COLOR[kind] ?? "#2563eb";
  const fill = connected ? stroke : "#ffffff";

  if (kind === "trigger") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" className="shrink-0">
        <polygon
          points="2,2 8.5,2 13,7 8.5,12 2,12"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "probabilistic") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" className="shrink-0">
        <polygon
          points="7,1.5 12.5,7 7,12.5 1.5,7"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "modifier") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" className="shrink-0">
        <rect
          x="2.2"
          y="2.2"
          width="9.6"
          height="9.6"
          rx="2"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
        />
      </svg>
    );
  }
  if (kind === "implicit_condition") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" className="shrink-0">
        <circle
          cx="7"
          cy="7"
          r="4.8"
          fill="#ffffff"
          stroke={stroke}
          strokeWidth="1.6"
          strokeDasharray="2.2 1.8"
        />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" className="shrink-0">
      <circle cx="7" cy="7" r="4.8" fill={fill} stroke={stroke} strokeWidth="1.6" />
    </svg>
  );
};

interface SubgraphContainerNodeProps {
  node: AnyNode;
  selected: boolean;
}

export const SubgraphContainerNode: React.FC<SubgraphContainerNodeProps> = ({ node, selected }) => {
  const updateNodeInternals = useUpdateNodeInternals();
  const data = (node.data ?? {}) as Record<string, unknown>;
  const groupId = String(data.groupId ?? node.id.replace(/^group::/, ""));
  const title = String(data.title ?? groupId);
  const accentColor = typeof data.accentColor === "string" ? data.accentColor : undefined;
  const memberCount = Number(data.memberCount ?? 0);
  const poolSummaries = Array.isArray(data.poolSummaries) ? (data.poolSummaries as PoolSummary[]) : [];
  const stateBadges = Array.isArray(data.stateBadges) ? (data.stateBadges as GroupStateBadge[]) : [];
  const rawPorts = Array.isArray(data.ports) ? (data.ports as PortDefinition[]) : [];
  const ports = useMemo(() => sortBlueprintPorts(rawPorts), [rawPorts]);
  const connectedSet = useMemo(
    () => new Set(Array.isArray(data.connectedPortIds) ? (data.connectedPortIds as string[]) : []),
    [data.connectedPortIds]
  );
  const expanded = Boolean(data.expanded);
  const diagnostic = data.diagnostic as GroupDiagnosticSummary | undefined;
  const instanceMeta = data.instanceMeta as SubgraphInstanceMeta | undefined;

  const hoveredPin = useStore((s) => s.hoveredPin);
  const setHoveredPin = useStore((s) => s.setHoveredPin);
  const poolHistory = useStore((s) => s.poolHistory);
  const renamePort = useStore((s) => s.renamePort);
  const renameGroup = useStore((s) => s.renameGroup);
  const setGroupAccentColor = useStore((s) => s.setGroupAccentColor);
  const setManagingPortsGroupId = useStore((s) => s.setManagingPortsGroupId);
  const isPinnedTab = useStore((s) =>
    Boolean(s.presentation?.views.some((v) => !v.isFullGraph && v.rootGroupId === groupId && v.pinned))
  );

  const [editingPortId, setEditingPortId] = useState<string | null>(null);
  const [draftPortLabel, setDraftPortLabel] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);
  const [isPulseActive, setIsPulseActive] = useState(false);
  const [poolDeltas, setPoolDeltas] = useState<Record<string, number>>({});
  const prevPoolValuesRef = useRef<Record<string, number>>({});
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deltaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsub = groupAnimationBus.subscribeGroup(groupId, (e) => {
      setIsPulseActive(true);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = setTimeout(() => {
        setIsPulseActive(false);
      }, Math.max(180, e.duration ?? 360));
    });
    return () => {
      unsub();
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, [groupId]);

  useEffect(() => {
    const prev = prevPoolValuesRef.current;
    const nextSnapshot: Record<string, number> = {};
    const changed: Record<string, number> = {};
    let hasPrev = Object.keys(prev).length > 0;

    for (let i = 0; i < poolSummaries.length; i++) {
      const p = poolSummaries[i];
      nextSnapshot[p.id] = p.value;
      if (hasPrev && typeof prev[p.id] === "number" && p.value !== prev[p.id]) {
        changed[p.id] = p.value - prev[p.id];
      }
    }
    prevPoolValuesRef.current = nextSnapshot;

    if (Object.keys(changed).length > 0) {
      setPoolDeltas(changed);
      if (deltaTimerRef.current) clearTimeout(deltaTimerRef.current);
      deltaTimerRef.current = setTimeout(() => {
        setPoolDeltas({});
      }, 950);
    }
  }, [poolSummaries]);

  useEffect(() => {
    return () => {
      if (deltaTimerRef.current) clearTimeout(deltaTimerRef.current);
    };
  }, []);

  const inPorts = useMemo(
    () => ports.filter((p) => p.direction === "in" || p.direction === "bidirectional"),
    [ports]
  );
  const outPorts = useMemo(
    () => ports.filter((p) => p.direction === "out" || p.direction === "bidirectional"),
    [ports]
  );

  const portsSignature = useMemo(
    () => ports.map((p) => `${p.id}:${p.order ?? ""}`).join("|"),
    [ports]
  );

  useEffect(() => {
    updateNodeInternals(node.id);
  }, [node.id, portsSignature, updateNodeInternals]);

  const hasDiagnostic =
    Boolean(diagnostic) &&
    ((diagnostic?.errorCount ?? 0) > 0 ||
      (diagnostic?.deadlockedCount ?? 0) > 0 ||
      (diagnostic?.failedVerificationCount ?? 0) > 0);
  const hasDangerState = stateBadges.some((b) => b.tone === "danger");

  const accent = getHeaderAccent(groupId, accentColor);

  const startEditingTitle = () => {
    setDraftTitle(title);
    setEditingTitle(true);
  };

  const commitTitleRename = () => {
    if (draftTitle.trim()) {
      renameGroup(groupId, draftTitle.trim());
    }
    setEditingTitle(false);
  };

  const startEditingPort = (port: PortDefinition) => {
    setEditingPortId(port.id);
    setDraftPortLabel(port.customLabel ?? port.label);
  };

  const commitPortRename = (portId: string) => {
    renamePort(groupId, portId, draftPortLabel);
    setEditingPortId(null);
  };

  const renderPortRow = (port: PortDefinition, side: "in" | "out") => {
    const isConnected = connectedSet.has(port.id);
    const isHovered = hoveredPin?.nodeId === node.id && hoveredPin?.handleId === port.id;
    const displayLabel = port.customLabel ?? port.label;
    const edgeCount = port.internalEdgeIds?.length ?? 0;
    const isEditing = editingPortId === port.id;

    return (
      <div
        key={`${side}-${port.id}`}
        onMouseEnter={() => setHoveredPin({ nodeId: node.id, handleId: port.id })}
        onMouseLeave={() => setHoveredPin(null)}
        className={cn(
          "group/pin relative flex items-center gap-1.5 min-h-[24px] py-0.5 transition-colors",
          side === "in" ? "pl-3 pr-1 justify-start" : "pr-3 pl-1 justify-end",
          isHovered && "bg-indigo-50/70 rounded"
        )}
      >
        <Handle
          id={port.id}
          type={side === "in" ? "target" : "source"}
          position={side === "in" ? Position.Left : Position.Right}
          style={{
            position: "absolute",
            top: "50%",
            left: side === "in" ? -7 : undefined,
            right: side === "out" ? -7 : undefined,
            transform: "translateY(-50%)",
            width: 14,
            height: 14,
            background: "transparent",
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <BlueprintPinShape
            kind={port.channelKind}
            connected={isConnected}
            color={port.color}
          />
        </Handle>

        {isEditing ? (
          <input
            type="text"
            autoFocus
            value={draftPortLabel}
            onChange={(e) => setDraftPortLabel(e.target.value)}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            onBlur={() => commitPortRename(port.id)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") commitPortRename(port.id);
              if (e.key === "Escape") setEditingPortId(null);
            }}
            className="nodrag nopan w-28 h-5 px-1 text-[11px] rounded border border-indigo-400 bg-white text-slate-900 focus:outline-none"
          />
        ) : (
          <div
            onDoubleClick={(e) => {
              e.stopPropagation();
              startEditingPort(port);
            }}
            title={`${displayLabel} (двойной клик для переименования)`}
            className={cn(
              "flex items-center gap-1 min-w-0 max-w-[140px]",
              side === "out" && "flex-row-reverse"
            )}
          >
            <span
              className={cn(
                "truncate text-[11px] leading-tight cursor-text",
                port.channelKind === "trigger"
                  ? "font-semibold text-slate-800"
                  : "font-medium text-slate-700",
                port.customLabel && "text-indigo-900"
              )}
            >
              {displayLabel}
            </span>
            {edgeCount > 1 && (
              <span className="text-[9px] font-mono text-slate-400 shrink-0">×{edgeCount}</span>
            )}
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                startEditingPort(port);
              }}
              className="nodrag nopan opacity-0 group-hover/pin:opacity-100 text-slate-400 hover:text-indigo-600 p-0.5 cursor-pointer shrink-0"
              title="Переименовать порт"
            >
              <Pencil className="h-2.5 w-2.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={cn(
        "relative min-w-[300px] max-w-[380px] rounded-xl border bg-white/95 shadow-sm transition-all duration-200",
        selected
          ? "border-indigo-500 ring-2 ring-indigo-200 shadow-md"
          : isPulseActive
            ? "border-indigo-400 ring-2 ring-indigo-300/80 shadow-md"
            : "border-slate-200/90 hover:border-indigo-300 hover:shadow",
        (hasDiagnostic || hasDangerState) && "border-rose-400 ring-1 ring-rose-200"
      )}
    >
      {/* Fallback invisible handles only when a side has zero ports */}
      {inPorts.length === 0 && (
        <Handle type="target" position={Position.Left} className="!w-2.5 !h-2.5 !bg-slate-300 !border-white" />
      )}
      {outPorts.length === 0 && (
        <Handle type="source" position={Position.Right} className="!w-2.5 !h-2.5 !bg-slate-300 !border-white" />
      )}

      {/* Blueprint Light Header Bar */}
      <div className={cn("flex items-center justify-between gap-2 border-b px-3 py-2 rounded-t-xl", accent.bar)}>
        <div className="flex items-center gap-2 min-w-0">
          <div className={cn("relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md", accent.iconBg)}>
            <Layers className="h-3.5 w-3.5" />
            {isPulseActive && (
              <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600" />
              </span>
            )}
          </div>
          <div className="min-w-0">
            {editingTitle ? (
              <div className="nodrag nopan space-y-1">
                <input
                  type="text"
                  autoFocus
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onBlur={commitTitleRename}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Enter") commitTitleRename();
                    if (e.key === "Escape") setEditingTitle(false);
                  }}
                  className="w-36 h-6 px-1.5 text-xs font-semibold rounded border border-indigo-400 bg-white text-slate-900 focus:outline-none"
                />
                <div className="flex items-center gap-1">
                  {Object.entries(ACCENT_PALETTE).map(([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      title={cfg.label}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setGroupAccentColor(groupId, key);
                      }}
                      className={cn(
                        "h-3 w-3 rounded-full cursor-pointer transition-transform hover:scale-125",
                        cfg.dot,
                        accentColor === key && "ring-2 ring-slate-700 ring-offset-1"
                      )}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="group/title flex items-center gap-1 min-w-0">
                  <div
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      startEditingTitle();
                    }}
                    title={`${title} (двойной клик для переименования)`}
                    className="truncate text-xs font-semibold text-slate-900 cursor-text"
                  >
                    {title}
                  </div>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      startEditingTitle();
                    }}
                    onDoubleClick={(e) => e.stopPropagation()}
                    title="Переименовать блок или сменить цвет"
                    className="nodrag nopan opacity-0 group-hover/title:opacity-100 text-slate-400 hover:text-indigo-600 p-0.5 cursor-pointer shrink-0 transition-opacity"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                  </button>
                  {instanceMeta && (
                    <span className="rounded bg-indigo-50 px-1 text-[9px] font-mono text-indigo-700 border border-indigo-200 shrink-0">
                      v{instanceMeta.templateVersion}
                      {instanceMeta.detached ? "·detached" : ""}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1">
                  <span className="text-[10px] text-slate-500">{memberCount} узлов</span>
                  {stateBadges.map((badge) => {
                    const toneCfg = BADGE_TONE_STYLE[badge.tone] ?? BADGE_TONE_STYLE.neutral;
                    return (
                      <span
                        key={badge.id}
                        title={`${badge.poolName}: ${badge.value}`}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-1.5 py-0 text-[9px] font-semibold leading-4 tracking-wide transition-colors",
                          toneCfg.pill
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", toneCfg.dot)} />
                        <span className="truncate max-w-[78px]">{badge.label}</span>
                      </span>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          {hasDiagnostic && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (diagnostic?.firstProblemNodeId) {
                  useStore.getState().jumpToCanonicalNode(diagnostic.firstProblemNodeId);
                }
              }}
              title="Перейти к проблемному узлу"
              className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-200 cursor-pointer mr-0.5"
            >
              <AlertTriangle className="h-3 w-3" />
              <span>{(diagnostic?.errorCount ?? 0) + (diagnostic?.warningCount ?? 0)}</span>
            </button>
          )}
          {instanceMeta && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                useStore.getState().setInspectingInstanceGroupId(groupId);
              }}
              title="Параметры компонента"
              className="rounded p-1 text-indigo-600 hover:bg-indigo-100 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              useStore.getState().togglePinGroup(groupId, { activate: false });
            }}
            title={isPinnedTab ? "Открепить вкладку" : "Закрепить как вкладку"}
            className={cn(
              "rounded p-1 cursor-pointer transition-colors",
              isPinnedTab
                ? "text-amber-600 bg-amber-50 hover:bg-amber-100"
                : "text-slate-500 hover:bg-slate-200/70 hover:text-indigo-700"
            )}
          >
            <Pin className={cn("h-3.5 w-3.5", isPinnedTab && "fill-amber-500/30")} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setManagingPortsGroupId(groupId);
            }}
            title="Настройка и переименование портов"
            className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-indigo-700 cursor-pointer"
          >
            <Cable className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              useStore.getState().toggleGroupExpanded(groupId);
            }}
            title={expanded ? "Свернуть" : "Развернуть на месте"}
            className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 cursor-pointer"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              useStore.getState().drillDownGroup(groupId);
            }}
            title="Открыть подграф (двойной клик)"
            className="rounded p-1 text-indigo-600 hover:bg-indigo-100 cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* UE Blueprint 2-Column Pin Grid */}
      {(inPorts.length > 0 || outPorts.length > 0) && (
        <div className="py-2 grid grid-cols-2 gap-x-2">
          <div className="flex flex-col gap-1">
            {inPorts.map((port) => renderPortRow(port, "in"))}
          </div>
          <div className="flex flex-col gap-1">
            {outPorts.map((port) => renderPortRow(port, "out"))}
          </div>
        </div>
      )}

      {/* Live Pool State Footer */}
      {poolSummaries.length > 0 && (
        <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/50 rounded-b-xl flex flex-wrap gap-1.5">
          {poolSummaries.map((p) => {
            const delta = poolDeltas[p.id];
            const ratio = p.range
              ? Math.min(Math.max((p.value - p.range[0]) / (p.range[1] - p.range[0]), 0), 1)
              : null;
            const history = poolHistory[p.id];
            const spark =
              history && history.length >= 2
                ? buildSparklinePath(history, 52, 14, p.range)
                : null;
            const sparkColors =
              spark?.trend === "up"
                ? { stroke: "#10b981", fill: "#10b98122" }
                : spark?.trend === "down"
                  ? { stroke: "#f43f5e", fill: "#f43f5e22" }
                  : { stroke: "#6366f1", fill: "#6366f11c" };
            return (
              <div
                key={p.id}
                className={cn(
                  "relative overflow-hidden inline-flex flex-col rounded-md border bg-white px-1.5 py-0.5 text-[10px] transition-colors",
                  delta !== undefined
                    ? delta > 0
                      ? "border-emerald-300 bg-emerald-50/40"
                      : "border-rose-300 bg-rose-50/40"
                    : "border-slate-200"
                )}
              >
                <div className="inline-flex items-center gap-1">
                  <span className="max-w-[90px] truncate text-slate-600">{p.name}</span>
                  <span className="font-mono font-semibold text-slate-900">{p.value}</span>
                  {delta !== undefined && (
                    <span
                      className={cn(
                        "font-mono font-bold text-[9px] leading-none px-1 py-0.5 rounded",
                        delta > 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      )}
                    >
                      {formatDelta(delta)}
                    </span>
                  )}
                </div>
                {spark && (
                  <svg
                    width="52"
                    height="14"
                    viewBox="0 0 52 14"
                    className="mt-0.5 block overflow-visible"
                    aria-hidden="true"
                  >
                    <path d={spark.areaPath} fill={sparkColors.fill} />
                    <path
                      d={spark.linePath}
                      fill="none"
                      stroke={sparkColors.stroke}
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {ratio !== null && (
                  <div className="mt-0.5 h-[3px] w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                      style={{ width: `${Math.round(ratio * 100)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
