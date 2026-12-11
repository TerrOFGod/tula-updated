import { StateCreator } from "zustand";
import { Edge, Node } from "@xyflow/react";
import {
  GraphPresentation,
  GraphViewTab,
  NodeVisualRole,
  Parameter,
  PrefixGroupingMode,
  PrefixGroupingRule,
  PresentationMode,
  ScopedEdgePathType,
  ScopedEdgeWaypointConfig,
  SubgraphGroup,
  SubgraphTemplate,
  TickBoundaryConfig,
} from "@tula/shared-types";
import {
  DEFAULT_DRONE_TEMPLATE,
  extractSubgraphTemplate,
  generatePrefixPresentation,
  mergeGroupPorts,
  recomputePresentationPorts,
  renameGroupPort,
  reorderGroupPort,
  reparameterizeSubgraphInstance,
  splitGroupPort,
} from "@tula/shared-utils";
import { buildSubgraphTemplateInstance } from "@/features/abstractions/services/subgraph-template-instantiator";
import { recalculateEdgesOptimalHandles } from "../helpers";

export interface ViewSlice {
  presentation: GraphPresentation | null;
  subgraphTemplates: SubgraphTemplate[];
  activeTabId: string;
  breadcrumbGroupIds: string[];
  presentationMode: PresentationMode;
  expandedGroupIds: Record<string, boolean>;
  showImplicitDependencies: boolean;
  selectedAggregatedEdgeId: string | null;
  focusedCanonicalNodeId: string | null;
  inspectingInstanceGroupId: string | null;
  managingPortsGroupId: string | null;
  hoveredPin: { nodeId: string; handleId: string } | null;

  setPresentation: (presentation: GraphPresentation | null) => void;
  setTickBoundary: (boundary: TickBoundaryConfig | undefined) => void;
  setSubgraphTemplates: (templates: SubgraphTemplate[]) => void;
  applyPrefixGrouping: (
    rulesOrOptions?:
      | PrefixGroupingRule[]
      | { rules?: PrefixGroupingRule[]; mode?: PrefixGroupingMode }
  ) => GraphPresentation;
  setActiveTab: (tabId: string) => void;
  openGroupTab: (groupId: string, options?: { pin?: boolean; ephemeral?: boolean }) => void;
  closeViewTab: (tabId: string) => void;
  togglePinViewTab: (tabId: string) => void;
  togglePinGroup: (groupId: string, options?: { activate?: boolean }) => void;
  closeUnpinnedTabs: () => void;
  drillDownGroup: (groupId: string) => void;
  navigateBreadcrumb: (index: number) => void;
  toggleGroupExpanded: (groupId: string) => void;
  setPresentationMode: (mode: PresentationMode) => void;
  setShowImplicitDependencies: (show: boolean) => void;
  setSelectedAggregatedEdgeId: (edgeId: string | null) => void;
  setFocusedCanonicalNodeId: (nodeId: string | null) => void;
  setInspectingInstanceGroupId: (groupId: string | null) => void;
  setManagingPortsGroupId: (groupId: string | null) => void;
  setHoveredPin: (pin: { nodeId: string; handleId: string } | null) => void;
  renamePort: (groupId: string, portId: string, customLabel: string) => void;
  reorderPort: (groupId: string, portId: string, delta: -1 | 1) => void;
  splitPort: (groupId: string, portId: string, internalNodeId: string, newLabel: string) => void;
  mergePorts: (groupId: string, targetPortId: string, sourcePortId: string) => void;
  attachEdgeToGroupPort: (groupId: string, portId: string, edgeId: string, internalNodeId: string) => void;
  updateGroupPosition: (groupId: string, position: { x: number; y: number }) => void;
  updateGroupPositionsBatch: (updates: Record<string, { x: number; y: number }>) => void;
  updateScopedNodePosition: (
    scopeKey: string,
    itemId: string,
    position: { x: number; y: number },
    seedPositions?: Record<string, { x: number; y: number }>
  ) => void;
  updateScopedPositionsBatch: (
    scopeKey: string,
    updates: Record<string, { x: number; y: number }>
  ) => void;
  resetScopeLayout: (scopeKey: string) => void;
  addScopedEdgeWaypoint: (
    scopeKey: string,
    edgeId: string,
    index: number,
    point: { x: number; y: number }
  ) => void;
  updateScopedEdgeWaypoint: (
    scopeKey: string,
    edgeId: string,
    index: number,
    point: { x: number; y: number }
  ) => void;
  removeScopedEdgeWaypoint: (scopeKey: string, edgeId: string, index: number) => void;
  setScopedEdgePathType: (
    scopeKey: string,
    edgeId: string,
    pathType: ScopedEdgePathType
  ) => void;
  resetScopedEdgeWaypoints: (scopeKey: string, edgeId: string) => void;
  clearAllScopedEdgeWaypoints: (scopeKey: string) => void;
  renameGroup: (groupId: string, title: string) => void;
  setGroupAccentColor: (groupId: string, accentColor?: string) => void;
  createManualGroup: (options: {
    title: string;
    nodeIds: string[];
    childGroupIds?: string[];
    parentGroupId?: string;
    accentColor?: string;
    position?: { x: number; y: number };
  }) => string | null;
  ungroupSubgraph: (groupId: string) => void;
  reassignNodeGroup: (nodeId: string, targetGroupId: string | null) => void;
  setNodeVisualRole: (nodeId: string, role: NodeVisualRole) => void;
  setTabViewport: (tabId: string, viewport: { x: number; y: number; zoom: number }) => void;
  jumpToCanonicalNode: (nodeId: string) => void;
  addSubgraphTemplate: (template: SubgraphTemplate) => void;
  removeSubgraphTemplate: (templateId: string) => void;
  ensureDefaultDroneTemplate: () => SubgraphTemplate;
  instantiateTemplate: (options: {
    templateId: string;
    instancePrefix: string;
    instanceTitle?: string;
    paramValues?: Record<string, number | boolean | string>;
    externalBindings?: Record<string, string>;
    basePosition?: { x: number; y: number };
  }) => string | null;
  reparameterizeInstance: (
    groupId: string,
    nextParamValues: Record<string, number | boolean | string>
  ) => boolean;
  detachInstance: (groupId: string) => void;
  extractGroupAsTemplate: (options: {
    groupId?: string;
    nodeIds?: string[];
    name: string;
    version?: string;
    description?: string;
  }) => SubgraphTemplate;
}

type StoreWithGraph = ViewSlice & {
  nodes?: Node[];
  edges?: Edge[];
  parameters?: Parameter[];
};

function buildGroupPath(groups: SubgraphGroup[], groupId: string): string[] {
  const byId = new Map<string, SubgraphGroup>();
  for (let i = 0; i < groups.length; i++) byId.set(groups[i].id, groups[i]);
  const rev: string[] = [];
  let cursor: string | undefined = groupId;
  const seen = new Set<string>();
  while (cursor && !seen.has(cursor)) {
    seen.add(cursor);
    rev.push(cursor);
    cursor = byId.get(cursor)?.parentGroupId;
  }
  return rev.reverse();
}

function isSystemTab(v: GraphViewTab): boolean {
  return Boolean(v.isSystem || v.id === "tab_overview" || v.id === "tab_full" || v.isFullGraph);
}

function normalizeViews(views: GraphViewTab[]): GraphViewTab[] {
  const normalized = views.map((v) =>
    isSystemTab(v) ? { ...v, isSystem: true, pinned: true, ephemeral: false } : v
  );
  const overview = normalized.find((v) => v.id === "tab_overview") ?? {
    id: "tab_overview",
    title: "Обзор системы",
    isFullGraph: false,
    isSystem: true,
    pinned: true,
  };
  const full = normalized.find((v) => v.isFullGraph || v.id === "tab_full") ?? {
    id: "tab_full",
    title: "Полный граф",
    isFullGraph: true,
    isSystem: true,
    pinned: true,
  };
  const userTabs = normalized.filter(
    (v) => v.id !== overview.id && v.id !== full.id && !v.isFullGraph
  );
  const pinnedUserTabs = userTabs.filter((v) => v.pinned);
  const openUserTabs = userTabs.filter((v) => !v.pinned);
  return [overview, ...pinnedUserTabs, ...openUserTabs, full];
}

export const createViewSlice: StateCreator<ViewSlice> = (set, get) => ({
  presentation: null,
  subgraphTemplates: [],
  activeTabId: "tab_full",
  breadcrumbGroupIds: [],
  presentationMode: "implementation",
  expandedGroupIds: {},
  showImplicitDependencies: false,
  selectedAggregatedEdgeId: null,
  focusedCanonicalNodeId: null,
  inspectingInstanceGroupId: null,
  managingPortsGroupId: null,
  hoveredPin: null,

  setPresentation: (presentation) =>
    set((state) => {
      if (!presentation || presentation.views.length === 0) {
        return {
          presentation,
          activeTabId: "tab_full",
          breadcrumbGroupIds: [],
          selectedAggregatedEdgeId: null,
        };
      }
      const nextViews = normalizeViews(presentation.views);
      const nextPres: GraphPresentation = { ...presentation, views: nextViews };
      const hasCurrentTab = nextViews.some((v) => v.id === state.activeTabId);
      return {
        presentation: nextPres,
        activeTabId: hasCurrentTab ? state.activeTabId : nextViews[0].id,
        breadcrumbGroupIds: hasCurrentTab ? state.breadcrumbGroupIds : [],
        selectedAggregatedEdgeId: null,
      };
    }),

  setSubgraphTemplates: (templates) => set({ subgraphTemplates: templates }),

  setTickBoundary: (boundary) =>
    set((state) => {
      if (!state.presentation) {
        if (!boundary) return {};
        return {
          presentation: {
            version: 1,
            groups: [],
            views: [
              {
                id: "tab_full",
                title: "Полный граф",
                isFullGraph: true,
                isSystem: true,
                pinned: true,
                ephemeral: false,
              },
            ],
            prefixRules: [],
            nodeRoles: {},
            tickBoundary: boundary,
          },
        };
      }
      return {
        presentation: {
          ...state.presentation,
          tickBoundary: boundary,
        },
      };
    }),

  applyPrefixGrouping: (rulesOrOptions) => {
    const state = get() as StoreWithGraph;
    const nodes = state.nodes ?? [];
    const edges = state.edges ?? [];
    const opts = Array.isArray(rulesOrOptions)
      ? { rules: rulesOrOptions }
      : (rulesOrOptions ?? {});
    const nextPresentation = generatePrefixPresentation(nodes as any, edges as any, {
      rules: opts.rules,
      mode: opts.mode,
      existingPresentation: state.presentation,
    });
    const hasGroups = nextPresentation.groups.length > 0;
    set({
      presentation: nextPresentation,
      activeTabId: hasGroups ? "tab_overview" : "tab_full",
      breadcrumbGroupIds: [],
      expandedGroupIds: {},
      selectedAggregatedEdgeId: null,
    });
    return nextPresentation;
  },

  setActiveTab: (tabId) =>
    set({
      activeTabId: tabId,
      breadcrumbGroupIds: [],
      selectedAggregatedEdgeId: null,
    }),

  openGroupTab: (groupId, options) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const group = pres.groups.find((g) => g.id === groupId);
      if (!group) return {};

      const groupPath = buildGroupPath(pres.groups, groupId);
      const existing = pres.views.find((v) => !v.isFullGraph && v.rootGroupId === groupId);
      const wantPin = Boolean(options?.pin);
      const wantEphemeral = wantPin ? false : Boolean(options?.ephemeral);

      if (existing) {
        const nextViews = normalizeViews(
          pres.views.map((v) => {
            if (v.id !== existing.id) return v;
            return {
              ...v,
              title: group.title,
              groupPath,
              pinned: wantPin ? true : v.pinned,
              ephemeral: wantPin ? false : options?.ephemeral === false ? false : v.ephemeral,
            };
          })
        );
        return {
          presentation: { ...pres, views: nextViews },
          activeTabId: existing.id,
          breadcrumbGroupIds: [],
          selectedAggregatedEdgeId: null,
        };
      }

      const filteredViews = wantEphemeral
        ? pres.views.filter((v) => isSystemTab(v) || v.pinned || !v.ephemeral)
        : pres.views;

      const newTab: GraphViewTab = {
        id: `tab_${groupId}`,
        title: group.title,
        rootGroupId: groupId,
        groupPath,
        isFullGraph: false,
        isSystem: false,
        pinned: wantPin,
        ephemeral: wantEphemeral,
      };

      return {
        presentation: { ...pres, views: normalizeViews([...filteredViews, newTab]) },
        activeTabId: newTab.id,
        breadcrumbGroupIds: [],
        selectedAggregatedEdgeId: null,
      };
    }),

  closeViewTab: (tabId) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const target = pres.views.find((v) => v.id === tabId);
      if (!target || isSystemTab(target)) return {};

      const idx = pres.views.findIndex((v) => v.id === tabId);
      const nextViews = normalizeViews(pres.views.filter((v) => v.id !== tabId));
      let nextActiveTabId = state.activeTabId;
      if (state.activeTabId === tabId) {
        const fallback = nextViews[Math.max(0, idx - 1)] ?? nextViews[0];
        nextActiveTabId = fallback ? fallback.id : "tab_overview";
      }

      return {
        presentation: { ...pres, views: nextViews },
        activeTabId: nextActiveTabId,
        breadcrumbGroupIds: [],
        selectedAggregatedEdgeId: null,
      };
    }),

  togglePinViewTab: (tabId) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const target = pres.views.find((v) => v.id === tabId);
      if (!target || isSystemTab(target)) return {};

      const nextPinned = !target.pinned;
      const nextViews = normalizeViews(
        pres.views.map((v) =>
          v.id === tabId ? { ...v, pinned: nextPinned, ephemeral: false } : v
        )
      );
      return {
        presentation: { ...pres, views: nextViews },
      };
    }),

  togglePinGroup: (groupId, options) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const group = pres.groups.find((g) => g.id === groupId);
      if (!group) return {};

      const groupPath = buildGroupPath(pres.groups, groupId);
      const existing = pres.views.find((v) => !v.isFullGraph && v.rootGroupId === groupId);

      if (existing) {
        if (existing.pinned) {
          // Unpin: if currently viewing this tab, keep it open unpinned; otherwise close it
          const nextViews =
            state.activeTabId === existing.id
              ? normalizeViews(
                  pres.views.map((v) =>
                    v.id === existing.id ? { ...v, pinned: false, ephemeral: false } : v
                  )
                )
              : normalizeViews(pres.views.filter((v) => v.id !== existing.id));
          return { presentation: { ...pres, views: nextViews } };
        }
        const nextViews = normalizeViews(
          pres.views.map((v) =>
            v.id === existing.id
              ? { ...v, title: group.title, groupPath, pinned: true, ephemeral: false }
              : v
          )
        );
        return {
          presentation: { ...pres, views: nextViews },
          ...(options?.activate
            ? { activeTabId: existing.id, breadcrumbGroupIds: [], selectedAggregatedEdgeId: null }
            : {}),
        };
      }

      const newTab: GraphViewTab = {
        id: `tab_${groupId}`,
        title: group.title,
        rootGroupId: groupId,
        groupPath,
        isFullGraph: false,
        isSystem: false,
        pinned: true,
        ephemeral: false,
      };
      return {
        presentation: { ...pres, views: normalizeViews([...pres.views, newTab]) },
        ...(options?.activate
          ? { activeTabId: newTab.id, breadcrumbGroupIds: [], selectedAggregatedEdgeId: null }
          : {}),
      };
    }),

  closeUnpinnedTabs: () =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const nextViews = normalizeViews(
        pres.views.filter((v) => isSystemTab(v) || v.pinned)
      );
      const stillExists = nextViews.some((v) => v.id === state.activeTabId);
      return {
        presentation: { ...pres, views: nextViews },
        activeTabId: stillExists ? state.activeTabId : "tab_overview",
        breadcrumbGroupIds: stillExists ? state.breadcrumbGroupIds : [],
        selectedAggregatedEdgeId: null,
      };
    }),

  drillDownGroup: (groupId) => {
    get().openGroupTab(groupId, { ephemeral: true });
  },

  navigateBreadcrumb: (index) =>
    set((state) => ({
      breadcrumbGroupIds: index < 0 ? [] : state.breadcrumbGroupIds.slice(0, index + 1),
      selectedAggregatedEdgeId: null,
    })),

  toggleGroupExpanded: (groupId) =>
    set((state) => ({
      expandedGroupIds: {
        ...state.expandedGroupIds,
        [groupId]: !state.expandedGroupIds[groupId],
      },
      selectedAggregatedEdgeId: null,
    })),

  setPresentationMode: (mode) =>
    set({ presentationMode: mode, selectedAggregatedEdgeId: null }),

  setShowImplicitDependencies: (show) =>
    set({ showImplicitDependencies: show, selectedAggregatedEdgeId: null }),

  setSelectedAggregatedEdgeId: (edgeId) =>
    set({ selectedAggregatedEdgeId: edgeId }),

  setFocusedCanonicalNodeId: (nodeId) =>
    set({ focusedCanonicalNodeId: nodeId }),

  setInspectingInstanceGroupId: (groupId) =>
    set({ inspectingInstanceGroupId: groupId }),

  setManagingPortsGroupId: (groupId) =>
    set({ managingPortsGroupId: groupId }),

  setHoveredPin: (hoveredPin) =>
    set({ hoveredPin }),

  renamePort: (groupId, portId, customLabel) =>
    set((state) => {
      if (!state.presentation) return {};
      return {
        presentation: renameGroupPort(state.presentation, groupId, portId, customLabel),
      };
    }),

  reorderPort: (groupId, portId, delta) =>
    set((state) => {
      if (!state.presentation) return {};
      return {
        presentation: reorderGroupPort(state.presentation, groupId, portId, delta),
      };
    }),

  splitPort: (groupId, portId, internalNodeId, newLabel) =>
    set((state) => {
      if (!state.presentation) return {};
      return {
        presentation: splitGroupPort(state.presentation, groupId, portId, internalNodeId, newLabel),
      };
    }),

  mergePorts: (groupId, targetPortId, sourcePortId) =>
    set((state) => {
      if (!state.presentation) return {};
      return {
        presentation: mergeGroupPorts(state.presentation, groupId, targetPortId, sourcePortId),
      };
    }),

  attachEdgeToGroupPort: (groupId, portId, edgeId, internalNodeId) =>
    set((state) => {
      if (!state.presentation) return {};
      return {
        presentation: {
          ...state.presentation,
          groups: state.presentation.groups.map((g) => {
            if (g.id !== groupId) return g;
            return {
              ...g,
              ports: g.ports.map((p) => {
                if (p.id !== portId) return p;
                const nextNodes = p.internalNodeIds.includes(internalNodeId)
                  ? p.internalNodeIds
                  : [...p.internalNodeIds, internalNodeId];
                const nextEdges = p.internalEdgeIds?.includes(edgeId)
                  ? p.internalEdgeIds
                  : [...(p.internalEdgeIds ?? []), edgeId];
                return { ...p, internalNodeIds: nextNodes, internalEdgeIds: nextEdges };
              }),
            };
          }),
        },
      };
    }),

  updateGroupPosition: (groupId, position) =>
    set((state) => {
      if (!state.presentation) return {};
      const prevPos = state.presentation.groupPositions?.[groupId];
      if (prevPos && prevPos.x === position.x && prevPos.y === position.y) return {};
      return {
        presentation: {
          ...state.presentation,
          groupPositions: {
            ...(state.presentation.groupPositions ?? {}),
            [groupId]: position,
          },
        },
      };
    }),

  updateGroupPositionsBatch: (updates) =>
    set((state) => {
      if (!state.presentation || Object.keys(updates).length === 0) return {};
      return {
        presentation: {
          ...state.presentation,
          groupPositions: {
            ...(state.presentation.groupPositions ?? {}),
            ...updates,
          },
        },
      };
    }),

  updateScopedNodePosition: (scopeKey, itemId, position, seedPositions) =>
    set((state) => {
      if (!state.presentation) return {};
      const existingScope = state.presentation.scopedNodePositions?.[scopeKey];
      const prevPos = existingScope?.[itemId];
      if (prevPos && prevPos.x === position.x && prevPos.y === position.y) return {};
      return {
        presentation: {
          ...state.presentation,
          scopedNodePositions: {
            ...(state.presentation.scopedNodePositions ?? {}),
            [scopeKey]: {
              ...(existingScope ?? seedPositions ?? {}),
              [itemId]: position,
            },
          },
        },
      };
    }),

  updateScopedPositionsBatch: (scopeKey, updates) =>
    set((state) => {
      if (!state.presentation || Object.keys(updates).length === 0) return {};
      const existingScope = state.presentation.scopedNodePositions?.[scopeKey] ?? {};
      return {
        presentation: {
          ...state.presentation,
          scopedNodePositions: {
            ...(state.presentation.scopedNodePositions ?? {}),
            [scopeKey]: {
              ...existingScope,
              ...updates,
            },
          },
        },
      };
    }),

  resetScopeLayout: (scopeKey) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const hasNodes = Boolean(pres.scopedNodePositions?.[scopeKey]);
      const hasEdges = Boolean(pres.scopedEdgeWaypoints?.[scopeKey]);
      if (!hasNodes && !hasEdges) return {};

      let nextNodeScoped = pres.scopedNodePositions;
      if (hasNodes && nextNodeScoped) {
        const copy = { ...nextNodeScoped };
        delete copy[scopeKey];
        nextNodeScoped = Object.keys(copy).length > 0 ? copy : undefined;
      }

      let nextEdgeScoped = pres.scopedEdgeWaypoints;
      if (hasEdges && nextEdgeScoped) {
        const copy = { ...nextEdgeScoped };
        delete copy[scopeKey];
        nextEdgeScoped = Object.keys(copy).length > 0 ? copy : undefined;
      }

      return {
        presentation: {
          ...pres,
          scopedNodePositions: nextNodeScoped,
          scopedEdgeWaypoints: nextEdgeScoped,
        },
      };
    }),

  addScopedEdgeWaypoint: (scopeKey, edgeId, index, point) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const scopeMap = pres.scopedEdgeWaypoints?.[scopeKey] ?? {};
      const existing: ScopedEdgeWaypointConfig = scopeMap[edgeId] ?? { points: [] };
      const nextPoints = [...existing.points];
      const insertIdx = Math.max(0, Math.min(index, nextPoints.length));
      nextPoints.splice(insertIdx, 0, { x: point.x, y: point.y });
      return {
        presentation: {
          ...pres,
          scopedEdgeWaypoints: {
            ...(pres.scopedEdgeWaypoints ?? {}),
            [scopeKey]: {
              ...scopeMap,
              [edgeId]: { ...existing, points: nextPoints },
            },
          },
        },
      };
    }),

  updateScopedEdgeWaypoint: (scopeKey, edgeId, index, point) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const scopeMap = pres.scopedEdgeWaypoints?.[scopeKey] ?? {};
      const existing: ScopedEdgeWaypointConfig = scopeMap[edgeId] ?? { points: [] };
      if (index < 0 || index >= existing.points.length) return {};
      const prev = existing.points[index];
      if (prev.x === point.x && prev.y === point.y) return {};
      const nextPoints = [...existing.points];
      nextPoints[index] = { x: point.x, y: point.y };
      return {
        presentation: {
          ...pres,
          scopedEdgeWaypoints: {
            ...(pres.scopedEdgeWaypoints ?? {}),
            [scopeKey]: {
              ...scopeMap,
              [edgeId]: { ...existing, points: nextPoints },
            },
          },
        },
      };
    }),

  removeScopedEdgeWaypoint: (scopeKey, edgeId, index) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const scopeMap = pres.scopedEdgeWaypoints?.[scopeKey];
      const existing = scopeMap?.[edgeId];
      if (!scopeMap || !existing || index < 0 || index >= existing.points.length) return {};
      const nextPoints = existing.points.filter((_, i) => i !== index);
      const nextScopeMap = { ...scopeMap };
      if (nextPoints.length === 0 && !existing.pathType) {
        delete nextScopeMap[edgeId];
      } else {
        nextScopeMap[edgeId] = { ...existing, points: nextPoints };
      }
      const nextAll = { ...(pres.scopedEdgeWaypoints ?? {}) };
      if (Object.keys(nextScopeMap).length === 0) delete nextAll[scopeKey];
      else nextAll[scopeKey] = nextScopeMap;
      return {
        presentation: {
          ...pres,
          scopedEdgeWaypoints: Object.keys(nextAll).length > 0 ? nextAll : undefined,
        },
      };
    }),

  setScopedEdgePathType: (scopeKey, edgeId, pathType) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres) return {};
      const scopeMap = pres.scopedEdgeWaypoints?.[scopeKey] ?? {};
      const existing: ScopedEdgeWaypointConfig = scopeMap[edgeId] ?? { points: [] };
      return {
        presentation: {
          ...pres,
          scopedEdgeWaypoints: {
            ...(pres.scopedEdgeWaypoints ?? {}),
            [scopeKey]: {
              ...scopeMap,
              [edgeId]: { ...existing, pathType },
            },
          },
        },
      };
    }),

  resetScopedEdgeWaypoints: (scopeKey, edgeId) =>
    set((state) => {
      const pres = state.presentation;
      const scopeMap = pres?.scopedEdgeWaypoints?.[scopeKey];
      if (!pres || !scopeMap || !scopeMap[edgeId]) return {};
      const nextScopeMap = { ...scopeMap };
      const existing = nextScopeMap[edgeId];
      if (existing.pathType) {
        nextScopeMap[edgeId] = { ...existing, points: [] };
      } else {
        delete nextScopeMap[edgeId];
      }
      const nextAll = { ...(pres.scopedEdgeWaypoints ?? {}) };
      if (Object.keys(nextScopeMap).length === 0) delete nextAll[scopeKey];
      else nextAll[scopeKey] = nextScopeMap;
      return {
        presentation: {
          ...pres,
          scopedEdgeWaypoints: Object.keys(nextAll).length > 0 ? nextAll : undefined,
        },
      };
    }),

  clearAllScopedEdgeWaypoints: (scopeKey) =>
    set((state) => {
      const pres = state.presentation;
      if (!pres?.scopedEdgeWaypoints?.[scopeKey]) return {};
      const nextAll = { ...pres.scopedEdgeWaypoints };
      delete nextAll[scopeKey];
      return {
        presentation: {
          ...pres,
          scopedEdgeWaypoints: Object.keys(nextAll).length > 0 ? nextAll : undefined,
        },
      };
    }),

  renameGroup: (groupId, title) =>
    set((state) => {
      if (!state.presentation) return {};
      const trimmed = title.trim();
      if (!trimmed) return {};
      const prevCustom = state.presentation.groupCustomizations?.[groupId] ?? {};
      return {
        presentation: {
          ...state.presentation,
          groups: state.presentation.groups.map((g) =>
            g.id === groupId ? { ...g, title: trimmed } : g
          ),
          views: state.presentation.views.map((v) =>
            v.rootGroupId === groupId ? { ...v, title: trimmed } : v
          ),
          groupCustomizations: {
            ...(state.presentation.groupCustomizations ?? {}),
            [groupId]: { ...prevCustom, customTitle: trimmed },
          },
        },
      };
    }),

  setGroupAccentColor: (groupId, accentColor) =>
    set((state) => {
      if (!state.presentation) return {};
      const prevCustom = state.presentation.groupCustomizations?.[groupId] ?? {};
      const nextGroupCustom = { ...prevCustom, accentColor };
      if (!nextGroupCustom.accentColor) delete nextGroupCustom.accentColor;

      const nextCustomizations = { ...(state.presentation.groupCustomizations ?? {}) };
      if (Object.keys(nextGroupCustom).length === 0) {
        delete nextCustomizations[groupId];
      } else {
        nextCustomizations[groupId] = nextGroupCustom;
      }

      return {
        presentation: {
          ...state.presentation,
          groups: state.presentation.groups.map((g) =>
            g.id === groupId ? { ...g, accentColor } : g
          ),
          groupCustomizations:
            Object.keys(nextCustomizations).length > 0 ? nextCustomizations : undefined,
        },
      };
    }),

  createManualGroup: (options) => {
    const state = get() as StoreWithGraph;
    const nodes = state.nodes ?? [];
    const edges = state.edges ?? [];
    const uniqueNodeIds = Array.from(new Set(options.nodeIds));
    const uniqueChildGroupIds = new Set(options.childGroupIds ?? []);
    if (uniqueNodeIds.length === 0 && uniqueChildGroupIds.size === 0) return null;

    const basePres: GraphPresentation = state.presentation ?? {
      version: 1,
      groups: [],
      views: normalizeViews([]),
      prefixRules: [],
      groupingMode: "auto",
      nodeRoles: {},
      groupPositions: {},
    };

    const groupId = `grp_manual_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const title = options.title.trim() || "Новая группа";
    const selectedNodeSet = new Set(uniqueNodeIds);

    const updatedExistingGroups = basePres.groups.map((g) => {
      const nextNodeIds = g.nodeIds.filter((id) => !selectedNodeSet.has(id));
      const nextParent = uniqueChildGroupIds.has(g.id) ? groupId : g.parentGroupId;
      if (nextNodeIds.length === g.nodeIds.length && nextParent === g.parentGroupId) return g;
      return { ...g, nodeIds: nextNodeIds, parentGroupId: nextParent };
    });

    const newGroup: SubgraphGroup = {
      id: groupId,
      title,
      parentGroupId: options.parentGroupId,
      nodeIds: uniqueNodeIds,
      ports: [],
      collapsedByDefault: true,
      layoutHint: "free",
      accentColor: options.accentColor,
      isManual: true,
    };

    const scopeKey = options.parentGroupId ? `group::${options.parentGroupId}` : "overview";
    const nextScopedNodes = options.position
      ? {
          ...(basePres.scopedNodePositions ?? {}),
          [scopeKey]: {
            ...(basePres.scopedNodePositions?.[scopeKey] ?? {}),
            [`group::${groupId}`]: options.position,
          },
        }
      : basePres.scopedNodePositions;

    const draftPres: GraphPresentation = {
      ...basePres,
      groups: [...updatedExistingGroups, newGroup],
      views: normalizeViews(basePres.views),
      scopedNodePositions: nextScopedNodes,
      groupCustomizations: {
        ...(basePres.groupCustomizations ?? {}),
        [groupId]: {
          customTitle: title,
          ...(options.accentColor ? { accentColor: options.accentColor } : {}),
        },
      },
    };

    const finalPres = recomputePresentationPorts(draftPres, nodes as any, edges as any);
    set({
      presentation: finalPres,
      activeTabId: state.activeTabId === "tab_full" ? "tab_overview" : state.activeTabId,
      selectedAggregatedEdgeId: null,
    });
    return groupId;
  },

  ungroupSubgraph: (groupId) =>
    set((state) => {
      const fullState = state as StoreWithGraph;
      const pres = fullState.presentation;
      if (!pres) return {};
      const target = pres.groups.find((g) => g.id === groupId);
      if (!target) return {};

      const nextGroups = pres.groups
        .filter((g) => g.id !== groupId)
        .map((g) => {
          let updated = g;
          if (g.parentGroupId === groupId) {
            updated = { ...updated, parentGroupId: target.parentGroupId };
          }
          if (target.parentGroupId && g.id === target.parentGroupId && target.nodeIds.length > 0) {
            const merged = Array.from(new Set([...updated.nodeIds, ...target.nodeIds]));
            updated = { ...updated, nodeIds: merged };
          }
          return updated;
        });

      const nextViews = normalizeViews(pres.views.filter((v) => v.rootGroupId !== groupId));
      const activeRemoved = !nextViews.some((v) => v.id === state.activeTabId);

      const nextPres = recomputePresentationPorts(
        {
          ...pres,
          groups: nextGroups,
          views: nextViews,
        },
        (fullState.nodes ?? []) as any,
        (fullState.edges ?? []) as any
      );

      return {
        presentation: nextPres,
        activeTabId: activeRemoved ? "tab_overview" : state.activeTabId,
        breadcrumbGroupIds: activeRemoved ? [] : state.breadcrumbGroupIds,
        selectedAggregatedEdgeId: null,
      };
    }),

  reassignNodeGroup: (nodeId, targetGroupId) =>
    set((state) => {
      const fullState = state as StoreWithGraph;
      if (!fullState.presentation) return {};
      const nextGroups = fullState.presentation.groups.map((g) => {
        const filtered = g.nodeIds.filter((id) => id !== nodeId);
        if (targetGroupId && g.id === targetGroupId) {
          return { ...g, nodeIds: [...filtered, nodeId] };
        }
        return filtered.length !== g.nodeIds.length ? { ...g, nodeIds: filtered } : g;
      });
      return {
        presentation: recomputePresentationPorts(
          {
            ...fullState.presentation,
            groups: nextGroups,
          },
          (fullState.nodes ?? []) as any,
          (fullState.edges ?? []) as any
        ),
      };
    }),

  setNodeVisualRole: (nodeId, role) =>
    set((state) => {
      if (!state.presentation) return {};
      if (state.presentation.nodeRoles[nodeId] === role) return {};
      return {
        presentation: {
          ...state.presentation,
          nodeRoles: {
            ...state.presentation.nodeRoles,
            [nodeId]: role,
          },
        },
      };
    }),

  setTabViewport: (tabId, viewport) =>
    set((state) => {
      if (!state.presentation) return {};
      let changed = false;
      const nextViews = state.presentation.views.map((v) => {
        if (v.id !== tabId) return v;
        if (
          v.viewport &&
          v.viewport.x === viewport.x &&
          v.viewport.y === viewport.y &&
          v.viewport.zoom === viewport.zoom
        ) {
          return v;
        }
        changed = true;
        return { ...v, viewport };
      });
      if (!changed) return {};
      return {
        presentation: {
          ...state.presentation,
          views: nextViews,
        },
      };
    }),

  jumpToCanonicalNode: (nodeId) => {
    const state = get();
    const pres = state.presentation;
    if (!pres) {
      set({
        activeTabId: "tab_full",
        breadcrumbGroupIds: [],
        focusedCanonicalNodeId: nodeId,
        selectedAggregatedEdgeId: null,
      });
      return;
    }

    const directGroup = pres.groups.find((g) => g.nodeIds.includes(nodeId));
    const nextMode =
      pres.nodeRoles[nodeId] === "technical" && state.presentationMode === "mechanics"
        ? "implementation"
        : state.presentationMode;

    if (!directGroup) {
      set({
        activeTabId: "tab_full",
        breadcrumbGroupIds: [],
        presentationMode: nextMode,
        focusedCanonicalNodeId: nodeId,
        selectedAggregatedEdgeId: null,
      });
      return;
    }

    set({
      presentationMode: nextMode,
      focusedCanonicalNodeId: nodeId,
      selectedAggregatedEdgeId: null,
    });
    state.openGroupTab(directGroup.id, { ephemeral: true });
  },

  addSubgraphTemplate: (template) =>
    set((state) => {
      const exists = state.subgraphTemplates.some((t) => t.id === template.id);
      return {
        subgraphTemplates: exists
          ? state.subgraphTemplates.map((t) => (t.id === template.id ? template : t))
          : [...state.subgraphTemplates, template],
      };
    }),

  removeSubgraphTemplate: (templateId) =>
    set((state) => ({
      subgraphTemplates: state.subgraphTemplates.filter((t) => t.id !== templateId),
    })),

  ensureDefaultDroneTemplate: () => {
    const existing = get().subgraphTemplates.find((t) => t.id === DEFAULT_DRONE_TEMPLATE.id);
    if (existing) return existing;
    set((state) => ({
      subgraphTemplates: [...state.subgraphTemplates, DEFAULT_DRONE_TEMPLATE],
    }));
    return DEFAULT_DRONE_TEMPLATE;
  },

  instantiateTemplate: (options) => {
    const fullState = get() as StoreWithGraph;
    const template =
      fullState.subgraphTemplates.find((t) => t.id === options.templateId) ??
      (options.templateId === DEFAULT_DRONE_TEMPLATE.id ? DEFAULT_DRONE_TEMPLATE : undefined);
    if (!template) return null;

    const existingNodes = fullState.nodes ?? [];
    const existingEdges = fullState.edges ?? [];
    const existingParams = fullState.parameters ?? [];

    const existingTopCount = (fullState.presentation?.groups ?? []).filter((g) => !g.parentGroupId).length;
    const built = buildSubgraphTemplateInstance({
      template,
      instancePrefix: options.instancePrefix,
      instanceTitle: options.instanceTitle,
      paramValues: options.paramValues,
      externalBindings: options.externalBindings,
      basePosition: options.basePosition ?? {
        x: 80 + (existingTopCount % 3) * 360,
        y: 80 + Math.floor(existingTopCount / 3) * 260,
      },
      existingNodes,
      existingParameters: existingParams,
    });

    const nextNodes = [...existingNodes, ...built.nodes];
    const nextEdges = recalculateEdgesOptimalHandles(nextNodes, [...existingEdges, ...built.edges]);
    const nextParams = [...existingParams, ...built.parameters];

    const prevPres: GraphPresentation = fullState.presentation ?? {
      version: 1,
      groups: [],
      views: [
        { id: "tab_overview", title: "Обзор системы", isFullGraph: false, isSystem: true, pinned: true },
        { id: "tab_full", title: "Полный граф", isFullGraph: true, isSystem: true, pinned: true },
      ],
      prefixRules: [],
      nodeRoles: {},
      groupPositions: {},
    };

    const rootGroupId = built.instanceMeta.groupId;
    const nextTab: GraphViewTab = {
      ...built.viewTab,
      groupPath: [rootGroupId],
      isSystem: false,
      pinned: false,
      ephemeral: false,
    };
    const nextPresentation: GraphPresentation = {
      ...prevPres,
      groups: [...prevPres.groups, ...built.groups],
      views: normalizeViews([...prevPres.views, nextTab]),
      nodeRoles: { ...prevPres.nodeRoles, ...built.nodeRoles },
      groupPositions: {
        ...(prevPres.groupPositions ?? {}),
        [rootGroupId]: {
          x: 80 + (existingTopCount % 3) * 360,
          y: 80 + Math.floor(existingTopCount / 3) * 260,
        },
      },
      instances: {
        ...(prevPres.instances ?? {}),
        [rootGroupId]: built.instanceMeta,
      },
    };

    set({
      nodes: nextNodes,
      edges: nextEdges,
      parameters: nextParams,
      presentation: nextPresentation,
      activeTabId: prevPres.views.some((v) => v.id === fullState.activeTabId)
        ? fullState.activeTabId
        : "tab_overview",
    } as Partial<StoreWithGraph>);

    return rootGroupId;
  },

  reparameterizeInstance: (groupId, nextParamValues) => {
    const fullState = get() as StoreWithGraph;
    const pres = fullState.presentation;
    const meta = pres?.instances?.[groupId];
    if (!pres || !meta || meta.detached) return false;

    const template =
      fullState.subgraphTemplates.find((t) => t.id === meta.templateId) ??
      (meta.templateId === DEFAULT_DRONE_TEMPLATE.id ? DEFAULT_DRONE_TEMPLATE : undefined);
    if (!template) return false;

    const res = reparameterizeSubgraphInstance({
      nodes: (fullState.nodes ?? []) as any,
      edges: (fullState.edges ?? []) as any,
      parameters: fullState.parameters ?? [],
      presentation: pres,
      groupId,
      template,
      nextParamValues,
    });

    if (!res.updated) return false;
    set({
      nodes: res.nodes,
      edges: res.edges,
      parameters: res.parameters,
      presentation: res.presentation,
    } as Partial<StoreWithGraph>);
    return true;
  },

  detachInstance: (groupId) =>
    set((state) => {
      const pres = state.presentation;
      const meta = pres?.instances?.[groupId];
      if (!pres || !meta) return {};
      return {
        presentation: {
          ...pres,
          instances: {
            ...(pres.instances ?? {}),
            [groupId]: { ...meta, detached: true },
          },
        },
      };
    }),

  extractGroupAsTemplate: (options) => {
    const fullState = get() as StoreWithGraph;
    const template = extractSubgraphTemplate({
      nodes: (fullState.nodes ?? []) as any,
      edges: (fullState.edges ?? []) as any,
      parameters: fullState.parameters ?? [],
      presentation: fullState.presentation,
      groupId: options.groupId,
      nodeIds: options.nodeIds,
      templateName: options.name,
      templateVersion: options.version ?? "1.0.0",
      description: options.description,
    });
    set((state) => ({
      subgraphTemplates: [...state.subgraphTemplates, template],
    }));
    return template;
  },
});
