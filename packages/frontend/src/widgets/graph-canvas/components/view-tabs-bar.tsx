"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Eye,
  GitBranch,
  Layers,
  Pencil,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Ungroup,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  GraphViewTab,
  PrefixGroupingMode,
  PrefixGroupingRule,
  SubgraphGroup,
} from "@tula/shared-types";
import { getProjectionScopeKey } from "@tula/shared-utils";
import { useStore } from "@/state/store/store";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/utils";

interface ViewTabsBarProps {
  onBeforeSwitchTab?: () => void;
  onResetLayoutAfterClear?: () => void;
}

interface HierarchyRow {
  group: SubgraphGroup;
  depth: number;
  totalNodes: number;
}

interface CustomRuleDraft {
  id: string;
  pattern: string;
  title: string;
}

const GROUPING_MODE_OPTIONS: Array<{
  mode: PrefixGroupingMode;
  label: string;
  desc: string;
}> = [
  {
    mode: "auto",
    label: "Авто (универсально + детект)",
    desc: "Универсальные префиксы (_, -, ., /); пресет DroneStack только по сигнатурам",
  },
  {
    mode: "universal",
    label: "Универсально по префиксам",
    desc: "Только общие разделители и топология без доменных эвристик",
  },
  {
    mode: "dronestack",
    label: "Пресет DroneStack",
    desc: "Жёсткое разбиение дронов (L1/M1/H1), станции и экономики",
  },
  {
    mode: "custom",
    label: "Свои правила",
    desc: "Пользовательское сопоставление «префикс → название блока»",
  },
];

function buildHierarchyRows(groups: SubgraphGroup[]): HierarchyRow[] {
  const childrenByParent = new Map<string | undefined, SubgraphGroup[]>();
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const list = childrenByParent.get(g.parentGroupId);
    if (list) list.push(g);
    else childrenByParent.set(g.parentGroupId, [g]);
  }

  const countTotal = (gid: string, directCount: number): number => {
    let sum = directCount;
    const kids = childrenByParent.get(gid) ?? [];
    for (let i = 0; i < kids.length; i++) {
      sum += countTotal(kids[i].id, kids[i].nodeIds.length);
    }
    return sum;
  };

  const rows: HierarchyRow[] = [];
  const visit = (parentId: string | undefined, depth: number) => {
    const kids = childrenByParent.get(parentId) ?? [];
    for (let i = 0; i < kids.length; i++) {
      const g = kids[i];
      rows.push({
        group: g,
        depth,
        totalNodes: countTotal(g.id, g.nodeIds.length),
      });
      visit(g.id, depth + 1);
    }
  };
  visit(undefined, 0);
  return rows;
}

export const ViewTabsBar: React.FC<ViewTabsBarProps> = ({
  onBeforeSwitchTab,
  onResetLayoutAfterClear,
}) => {
  const {
    presentation,
    activeTabId,
    breadcrumbGroupIds,
    presentationMode,
    showImplicitDependencies,
    setActiveTab,
    openGroupTab,
    closeViewTab,
    togglePinViewTab,
    togglePinGroup,
    closeUnpinnedTabs,
    renameGroup,
    ungroupSubgraph,
    resetScopeLayout,
    navigateBreadcrumb,
    applyPrefixGrouping,
    setPresentationMode,
    setShowImplicitDependencies,
  } = useStore(
    useShallow((s) => ({
      presentation: s.presentation,
      activeTabId: s.activeTabId,
      breadcrumbGroupIds: s.breadcrumbGroupIds,
      presentationMode: s.presentationMode,
      showImplicitDependencies: s.showImplicitDependencies,
      setActiveTab: s.setActiveTab,
      openGroupTab: s.openGroupTab,
      closeViewTab: s.closeViewTab,
      togglePinViewTab: s.togglePinViewTab,
      togglePinGroup: s.togglePinGroup,
      closeUnpinnedTabs: s.closeUnpinnedTabs,
      renameGroup: s.renameGroup,
      ungroupSubgraph: s.ungroupSubgraph,
      resetScopeLayout: s.resetScopeLayout,
      navigateBreadcrumb: s.navigateBreadcrumb,
      applyPrefixGrouping: s.applyPrefixGrouping,
      setPresentationMode: s.setPresentationMode,
      setShowImplicitDependencies: s.setShowImplicitDependencies,
    }))
  );

  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [renamingGroupId, setRenamingGroupId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const [rulesMenuOpen, setRulesMenuOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<PrefixGroupingMode>("auto");
  const [customRuleDrafts, setCustomRuleDrafts] = useState<CustomRuleDraft[]>([
    { id: "cr_1", pattern: "AUTH_", title: "Авторизация" },
  ]);
  const rulesMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (presentation?.groupingMode) {
      setSelectedMode(presentation.groupingMode);
    }
  }, [presentation?.groupingMode]);

  useEffect(() => {
    if (!pickerOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
        setRenamingGroupId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPickerOpen(false);
        setRenamingGroupId(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [pickerOpen]);

  useEffect(() => {
    if (!rulesMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rulesMenuRef.current && !rulesMenuRef.current.contains(e.target as Node)) {
        setRulesMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRulesMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [rulesMenuOpen]);

  const views = presentation?.views ?? [
    { id: "tab_full", title: "Полный граф", isFullGraph: true, isSystem: true, pinned: true },
  ];

  const groupMap = useMemo(() => {
    const m = new Map<string, string>();
    if (presentation?.groups) {
      for (const g of presentation.groups) {
        m.set(g.id, g.title);
      }
    }
    return m;
  }, [presentation]);

  const hierarchyRows = useMemo(
    () => buildHierarchyRows(presentation?.groups ?? []),
    [presentation?.groups]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return hierarchyRows;
    return hierarchyRows.filter(
      (r) =>
        r.group.title.toLowerCase().includes(q) || r.group.id.toLowerCase().includes(q)
    );
  }, [hierarchyRows, searchQuery]);

  const pinnedGroupIds = useMemo(() => {
    const set = new Set<string>();
    for (const v of views) {
      if (!v.isFullGraph && v.rootGroupId && v.pinned) set.add(v.rootGroupId);
    }
    return set;
  }, [views]);

  const isSys = (v: GraphViewTab) =>
    Boolean(v.isSystem || v.id === "tab_overview" || v.id === "tab_full" || v.isFullGraph);

  const overviewTab = views.find((v) => v.id === "tab_overview");
  const fullTab = views.find((v) => v.isFullGraph || v.id === "tab_full");
  const userTabs = views.filter(
    (v) => !isSys(v) && v.id !== overviewTab?.id && v.id !== fullTab?.id
  );
  const hasUnpinnedUserTabs = userTabs.some((v) => !v.pinned);

  const activeTab = views.find((v) => v.id === activeTabId) ?? views[0];

  const runGrouping = (modeOverride?: PrefixGroupingMode, rulesOverride?: PrefixGroupingRule[]) => {
    onBeforeSwitchTab?.();
    const res = applyPrefixGrouping({
      mode: modeOverride ?? presentation?.groupingMode ?? "auto",
      rules: rulesOverride,
    });
    if (res.groups.length === 0) {
      toast.info("Подходящих префиксных групп не найдено — показан полный граф");
    } else {
      toast.success(`Создано групп: ${res.groups.length}`);
    }
  };

  const handleOpenRulesMenu = () => {
    setRulesMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        setSelectedMode(presentation?.groupingMode ?? "auto");
        if (
          presentation?.groupingMode === "custom" &&
          presentation.prefixRules.length > 0
        ) {
          setCustomRuleDrafts(
            presentation.prefixRules.map((r, i) => ({
              id: r.id || `cr_${i}`,
              pattern: r.pattern,
              title: r.groupTitle,
            }))
          );
        }
      }
      return next;
    });
  };

  const handleApplyRulesPopover = () => {
    const validRules: PrefixGroupingRule[] =
      selectedMode === "custom"
        ? customRuleDrafts
            .filter((r) => r.pattern.trim().length > 0 && r.title.trim().length > 0)
            .map((r, idx) => {
              const pat = r.pattern.trim();
              const slug = pat.toLowerCase().replace(/[^a-z0-9_-]/g, "_") || `r${idx}`;
              return {
                id: r.id || `custom_${idx}`,
                target: "both" as const,
                pattern: pat,
                isRegex: false,
                groupId: `grp_custom_${slug}_${idx}`,
                groupTitle: r.title.trim(),
                priority: (idx + 1) * 10,
              };
            })
        : [];
    setRulesMenuOpen(false);
    runGrouping(selectedMode, selectedMode === "custom" ? validRules : undefined);
  };

  const handleSelectTab = (tabId: string) => {
    if (tabId === activeTabId && breadcrumbGroupIds.length === 0) return;
    onBeforeSwitchTab?.();
    setActiveTab(tabId);
  };

  const activeGroupPath = useMemo(() => {
    if (!activeTab || activeTab.isFullGraph) return [];
    if (breadcrumbGroupIds.length > 0) {
      return activeTab.rootGroupId
        ? [activeTab.rootGroupId, ...breadcrumbGroupIds]
        : breadcrumbGroupIds;
    }
    if (activeTab.groupPath && activeTab.groupPath.length > 0) {
      return activeTab.groupPath;
    }
    return activeTab.rootGroupId ? [activeTab.rootGroupId] : [];
  }, [activeTab, breadcrumbGroupIds]);

  const currentScopeGroupId =
    breadcrumbGroupIds.length > 0
      ? breadcrumbGroupIds[breadcrumbGroupIds.length - 1]
      : activeTab?.rootGroupId;
  const currentScopeKey = getProjectionScopeKey(currentScopeGroupId);
  const hasSavedScopeLayout = Boolean(
    !activeTab?.isFullGraph &&
      (presentation?.scopedNodePositions?.[currentScopeKey] ||
        presentation?.scopedEdgeWaypoints?.[currentScopeKey])
  );

  const commitTreeRename = (groupId: string) => {
    if (renameDraft.trim()) {
      renameGroup(groupId, renameDraft.trim());
    }
    setRenamingGroupId(null);
  };

  const renderTabPill = (tab: GraphViewTab) => {
    const isActive = tab.id === activeTabId;
    const system = isSys(tab);
    const fullPathTitle =
      tab.groupPath && tab.groupPath.length > 1
        ? tab.groupPath.map((gid) => groupMap.get(gid) ?? gid).join(" › ")
        : tab.title;

    return (
      <div
        key={tab.id}
        onAuxClick={(e) => {
          if (e.button === 1 && !system) {
            e.preventDefault();
            closeViewTab(tab.id);
          }
        }}
        className={cn(
          "group/tab inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors",
          isActive
            ? "bg-indigo-600 text-white shadow-xs"
            : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
        )}
      >
        <button
          type="button"
          onClick={() => handleSelectTab(tab.id)}
          onDoubleClick={() => {
            if (!system && tab.ephemeral) {
              togglePinViewTab(tab.id);
            }
          }}
          title={
            tab.ephemeral
              ? `${fullPathTitle} — временная вкладка (двойной клик закрепит)`
              : fullPathTitle
          }
          className="inline-flex items-center gap-1 cursor-pointer min-w-0"
        >
          <Layers className="h-3 w-3 opacity-80 shrink-0" />
          <span className={cn("max-w-[160px] truncate", tab.ephemeral && "italic")}>
            {tab.title}
          </span>
        </button>

        {!system && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                togglePinViewTab(tab.id);
              }}
              title={tab.pinned ? "Открепить вкладку" : "Закрепить вкладку"}
              className={cn(
                "rounded p-0.5 transition-opacity cursor-pointer shrink-0",
                tab.pinned
                  ? isActive
                    ? "opacity-100 text-amber-200 hover:text-white"
                    : "opacity-100 text-amber-600 hover:bg-amber-100"
                  : isActive
                    ? "opacity-70 hover:opacity-100 text-indigo-100 hover:bg-indigo-500"
                    : "opacity-0 group-hover/tab:opacity-100 text-slate-400 hover:text-indigo-700 hover:bg-slate-200"
              )}
            >
              <Pin className={cn("h-2.5 w-2.5", tab.pinned && "fill-current")} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBeforeSwitchTab?.();
                closeViewTab(tab.id);
              }}
              title="Закрыть вкладку"
              className={cn(
                "rounded p-0.5 transition-opacity cursor-pointer shrink-0",
                isActive
                  ? "opacity-80 hover:opacity-100 text-indigo-100 hover:bg-indigo-500"
                  : "opacity-55 hover:opacity-100 text-slate-400 hover:text-rose-600 hover:bg-slate-200"
              )}
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-slate-50/90 px-4 py-1.5 text-xs">
      {/* Left: System tabs + User pinned/open tabs + Hierarchy Picker (+) + Context Breadcrumbs */}
      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
        <div className="flex items-center gap-1 flex-wrap">
          {overviewTab && renderTabPill(overviewTab)}
          {userTabs.map((tab) => renderTabPill(tab))}

          {presentation && presentation.groups.length > 0 && (
            <div className="relative" ref={pickerRef}>
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                title="Открыть, переименовать или закрепить иерархию"
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border border-dashed px-2 py-1 text-xs font-medium transition-colors cursor-pointer",
                  pickerOpen
                    ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                    : "border-slate-300 bg-white/80 text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                )}
              >
                <Plus className="h-3 w-3" />
                <span className="hidden sm:inline">Иерархия</span>
              </button>

              {pickerOpen && (
                <div className="absolute left-0 top-full mt-1.5 z-50 w-88 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
                  <div className="p-2 border-b border-slate-100 bg-slate-50/70">
                    <div className="relative flex items-center">
                      <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                      <input
                        type="text"
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Поиск блока или подграфа..."
                        className="w-full h-7 rounded-md border border-slate-200 bg-white pl-7 pr-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto py-1">
                    {filteredRows.length === 0 ? (
                      <div className="px-3 py-4 text-center text-[11px] text-slate-400">
                        Ничего не найдено
                      </div>
                    ) : (
                      filteredRows.map(({ group, depth, totalNodes }) => {
                        const isPinned = pinnedGroupIds.has(group.id);
                        const isCurrent = currentScopeGroupId === group.id;
                        const isRenaming = renamingGroupId === group.id;
                        return (
                          <div
                            key={group.id}
                            style={{ paddingLeft: `${10 + depth * 14}px` }}
                            className={cn(
                              "group/row flex items-center justify-between gap-1 pr-2 py-1 text-xs hover:bg-slate-100/80 transition-colors",
                              isCurrent && "bg-indigo-50/70"
                            )}
                          >
                            {isRenaming ? (
                              <input
                                type="text"
                                autoFocus
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                onBlur={() => commitTreeRename(group.id)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") commitTreeRename(group.id);
                                  if (e.key === "Escape") setRenamingGroupId(null);
                                }}
                                className="flex-1 h-6 rounded border border-indigo-400 bg-white px-1.5 text-xs text-slate-900 focus:outline-none"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onBeforeSwitchTab?.();
                                  openGroupTab(group.id, { ephemeral: false });
                                  setPickerOpen(false);
                                }}
                                className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer py-0.5"
                              >
                                {depth > 0 && (
                                  <ChevronRight className="h-3 w-3 text-slate-300 shrink-0" />
                                )}
                                <span
                                  className={cn(
                                    "truncate",
                                    depth === 0
                                      ? "font-medium text-slate-800"
                                      : "text-slate-600",
                                    isCurrent && "text-indigo-700 font-semibold"
                                  )}
                                >
                                  {group.title}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                  ({totalNodes})
                                </span>
                              </button>
                            )}

                            <div className="flex items-center gap-0.5 shrink-0">
                              {!isRenaming && (
                                <>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setRenamingGroupId(group.id);
                                      setRenameDraft(group.title);
                                    }}
                                    title="Переименовать"
                                    className="rounded p-1 text-slate-400 opacity-0 group-hover/row:opacity-100 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer transition-opacity"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      ungroupSubgraph(group.id);
                                      toast.success("Группа расформирована — узлы сохранены");
                                    }}
                                    title="Расформировать группу (узлы останутся)"
                                    className="rounded p-1 text-slate-400 opacity-0 group-hover/row:opacity-100 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-opacity"
                                  >
                                    <Ungroup className="h-3 w-3" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  togglePinGroup(group.id, { activate: false });
                                }}
                                title={
                                  isPinned
                                    ? "Открепить из верхней панели"
                                    : "Закрепить в верхней панели"
                                }
                                className={cn(
                                  "rounded p-1 transition-colors cursor-pointer shrink-0",
                                  isPinned
                                    ? "text-amber-600 bg-amber-50 hover:bg-amber-100"
                                    : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                )}
                              >
                                <Pin className={cn("h-3 w-3", isPinned && "fill-current")} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {hasUnpinnedUserTabs && (
                    <div className="border-t border-slate-100 bg-slate-50/70 px-2.5 py-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          closeUnpinnedTabs();
                          setPickerOpen(false);
                        }}
                        className="text-[11px] font-medium text-slate-600 hover:text-rose-600 cursor-pointer"
                      >
                        Закрыть незакреплённые
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {fullTab && (
            <div className="pl-1 ml-0.5 border-l border-slate-200">
              {renderTabPill(fullTab)}
            </div>
          )}
        </div>

        {/* Context Breadcrumbs for opened group / nested subgroup */}
        {activeGroupPath.length > 0 && (
          <div className="flex items-center gap-1 pl-2 ml-1 border-l border-slate-300 text-slate-600">
            <button
              type="button"
              onClick={() => {
                onBeforeSwitchTab?.();
                if (breadcrumbGroupIds.length > 0 && activeTab?.id) {
                  navigateBreadcrumb(-1);
                } else {
                  setActiveTab("tab_overview");
                }
              }}
              className="hover:text-indigo-700 font-medium cursor-pointer"
            >
              Обзор системы
            </button>
            {activeGroupPath.map((gid, idx) => {
              const isLast = idx === activeGroupPath.length - 1;
              return (
                <React.Fragment key={`${gid}-${idx}`}>
                  <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => {
                      if (isLast) return;
                      onBeforeSwitchTab?.();
                      openGroupTab(gid, { ephemeral: true });
                    }}
                    className={cn(
                      "truncate max-w-[150px]",
                      isLast
                        ? "font-semibold text-indigo-700 cursor-default"
                        : "hover:text-indigo-700 cursor-pointer"
                    )}
                  >
                    {groupMap.get(gid) ?? gid}
                  </button>
                </React.Fragment>
              );
            })}
            {activeTab && !isSys(activeTab) && !activeTab.pinned && (
              <button
                type="button"
                onClick={() => togglePinViewTab(activeTab.id)}
                title="Закрепить текущий блок в верхней панели"
                className="ml-1 inline-flex items-center gap-0.5 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 hover:bg-amber-100 cursor-pointer"
              >
                <Pin className="h-2.5 w-2.5" />
                <span>Закрепить</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right: Reset scoped layout, Prefix grouping split-button + rules editor, Mode toggle, Implicit Condition Dependencies */}
      <div className="flex items-center gap-2 shrink-0">
        {hasSavedScopeLayout && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetScopeLayout(currentScopeKey);
              onResetLayoutAfterClear?.();
              toast.success("Раскладка текущего вида сброшена на компактную");
            }}
            className="h-7 px-2 text-xs gap-1 bg-white text-slate-600 hover:text-indigo-700"
            title="Сбросить ручные позиции и изгибы в этом подграфе"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden lg:inline">Сбросить вид</span>
          </Button>
        )}

        <div className="relative inline-flex items-center" ref={rulesMenuRef}>
          <button
            type="button"
            onClick={() => runGrouping()}
            className="inline-flex h-7 items-center gap-1.5 rounded-l-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            title="Сгруппировать узлы по текущему режиму и правилам"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>По префиксам</span>
          </button>
          <button
            type="button"
            onClick={handleOpenRulesMenu}
            className={cn(
              "inline-flex h-7 items-center rounded-r-md border border-l-0 border-slate-200 bg-white px-1.5 text-slate-500 hover:bg-slate-50 hover:text-indigo-700 cursor-pointer",
              rulesMenuOpen && "bg-indigo-50 text-indigo-700"
            )}
            title="Выбрать режим группировки и настроить правила префиксов"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {rulesMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 z-50 w-96 rounded-xl border border-slate-200 bg-white p-3 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Режим и правила группировки
                </span>
                <button
                  type="button"
                  onClick={() => setRulesMenuOpen(false)}
                  className="rounded p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-1.5">
                {GROUPING_MODE_OPTIONS.map((opt) => (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => setSelectedMode(opt.mode)}
                    className={cn(
                      "w-full rounded-lg border px-2.5 py-1.5 text-left transition-colors cursor-pointer",
                      selectedMode === opt.mode
                        ? "border-indigo-400 bg-indigo-50/70"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    )}
                  >
                    <div
                      className={cn(
                        "text-xs font-medium",
                        selectedMode === opt.mode ? "text-indigo-800" : "text-slate-800"
                      )}
                    >
                      {opt.label}
                    </div>
                    <div className="text-[10px] text-slate-500">{opt.desc}</div>
                  </button>
                ))}
              </div>

              {selectedMode === "custom" && (
                <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Префикс → Название группы
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomRuleDrafts((prev) => [
                          ...prev,
                          { id: `cr_${Date.now()}`, pattern: "", title: "" },
                        ])
                      }
                      className="inline-flex items-center gap-0.5 text-[11px] font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Правило</span>
                    </button>
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-1.5">
                    {customRuleDrafts.map((rule) => (
                      <div key={rule.id} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={rule.pattern}
                          onChange={(e) =>
                            setCustomRuleDrafts((prev) =>
                              prev.map((item) =>
                                item.id === rule.id
                                  ? { ...item, pattern: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Префикс (напр. INV_)"
                          className="w-28 h-7 rounded border border-slate-200 bg-white px-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-400"
                        />
                        <span className="text-slate-400">→</span>
                        <input
                          type="text"
                          value={rule.title}
                          onChange={(e) =>
                            setCustomRuleDrafts((prev) =>
                              prev.map((item) =>
                                item.id === rule.id
                                  ? { ...item, title: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Название блока"
                          className="flex-1 h-7 rounded border border-slate-200 bg-white px-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-400"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setCustomRuleDrafts((prev) =>
                              prev.filter((item) => item.id !== rule.id)
                            )
                          }
                          className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Удалить правило"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button
                type="button"
                size="sm"
                onClick={handleApplyRulesPopover}
                className="w-full h-7 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Применить группировку
              </Button>
            </div>
          )}
        </div>

        <div className="flex items-center rounded-md border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => setPresentationMode("mechanics")}
            className={cn(
              "rounded px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              presentationMode === "mechanics"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Механика
          </button>
          <button
            type="button"
            onClick={() => setPresentationMode("implementation")}
            className={cn(
              "rounded px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              presentationMode === "implementation"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            Реализация
          </button>
        </div>

        <Button
          type="button"
          variant={showImplicitDependencies ? "default" : "outline"}
          size="sm"
          onClick={() => setShowImplicitDependencies(!showImplicitDependencies)}
          className={cn(
            "h-7 px-2.5 text-xs gap-1",
            showImplicitDependencies
              ? "bg-purple-600 hover:bg-purple-700 text-white"
              : "bg-white text-slate-700"
          )}
          title="Показать чтения чужих Pool из выражений conditionValue"
        >
          <GitBranch className="h-3.5 w-3.5" />
          <Eye className="h-3 w-3" />
          <span className="hidden md:inline">Зависимости условий</span>
        </Button>
      </div>
    </div>
  );
};
