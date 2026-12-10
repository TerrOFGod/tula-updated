"use client";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  Node,
  Edge,
  Connection,
  NodeChange,
  EdgeChange,
  Panel,
  useReactFlow,
  useStoreApi,
  ReactFlowProvider,
  XYPosition,
  ConnectionMode,
  SelectionMode,
} from "@xyflow/react";
import { toast } from "sonner";
import { EdgeChannelKind, PortDefinition } from "@tula/shared-types";
import { markerEnd } from "@/shared/utils";
import "@xyflow/react/dist/style.css";

import dynamic from "next/dynamic";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Camera, ChevronDown, Download, FileJson, FolderPlus, Upload } from "lucide-react";
import { Button } from '@/shared/ui/button';
import { Toolbar } from "./components/toolbar";
import { useStore } from "@/state/store/store";
import { useShallow } from "zustand/react/shallow";
import { useNodeActions } from "@/entities/node/nodes/hooks/use-node-actions";
import { edgeTypes } from "@/features/edges";
import { nodeTypes } from "@/entities/node/nodes";

import { NodeLibraryPanel } from "./components/node-library-panel";
import { ParametersPanel } from "./components/parameters-panel";
import { CanvasLegend } from "./components/canvas-legend";
import { ActiveOverlayBanner } from "./components/active-overlay-banner";
import { defaultEdgeOptions, nodeColor } from "./model/canvas-config";
import { UnifiedCanvasHud } from "./components/unified-canvas-hud";
import { ViewTabsBar } from "./components/view-tabs-bar";
import { AggregatedEdgePopover } from "./components/aggregated-edge-popover";
import { SubgraphInstanceInspector } from "./components/subgraph-instance-inspector";
import { PortManagerPopover } from "./components/port-manager-popover";
import { RightSidebarTrigger } from "./components/right-sidebar-trigger";
import { useGraphSync } from "./hooks/use-graph-sync";
import { useGraphIO } from "@/features/graph-import/use-graph-io";
import { useLocale } from "@/shared/i18n/locale-context";
import { useNodeDoubleClick } from "@/features/node-edit/hooks/use-node-double-click";
import {
  AGGREGATED_EDGE_PREFIX,
  buildCanvasProjection,
  getProjectionScopeKey,
  IMPLICIT_EDGE_PREFIX,
  SUBGRAPH_NODE_PREFIX,
} from "@tula/shared-utils";

import { NodeDetailsModal } from "@/features/node-details/node-details-modal";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/shared/ui/sidebar';
import { RightSidebarProvider } from '@/shared/ui/right-sidebar-provider';
import { StructType } from '@tula/shared-types';
import { ActiveCanvasProvider } from '@/shared/active-canvas-context';
import { AbstractionLibrarySidebar } from "@/features/abstractions/components/abstraction-library-sidebar";
import { setConcreteConfigOpen } from '@/shared/concrete-config-guard';
import { cn } from '@/shared/utils';

const Eraser = dynamic(
  () => import("./components/eraser").then((m) => m.Eraser),
  { ssr: false }
);
const AbstractionConcreteConfig = dynamic(
  () => import("@/features/abstractions/components/abstraction-concrete-config").then((m) => m.AbstractionConcreteConfig),
  { ssr: false }
);
const SvgExportDialog = dynamic(
  () => import("@/features/graph-export/svg-export-dialog").then((m) => m.SvgExportDialog),
  { ssr: false }
);

const SIDEBAR_PROVIDER_STYLE = {
  "--sidebar-width": "5rem",
  "--sidebar-width-mobile": "18rem",
  "--sidebar-width-icon": "0rem",
} as React.CSSProperties;

const handleDragOver = (event: React.DragEvent) => event.preventDefault();

const CanvasMiniMap = memo(function CanvasMiniMap() {
  const hoveredTargetId = useStore((s) => s.hoveredTriggerTargetId);
  const getNodeClassName = useCallback(
    (n: Node) => (n.id === hoveredTargetId ? "!fill-yellow-400 !stroke-yellow-500 animate-pulse" : ""),
    [hoveredTargetId]
  );

  return (
    <MiniMap
      position="bottom-left"
      bgColor="#f8fafc"
      maskColor="rgba(15, 23, 42, 0.08)"
      maskStrokeColor="#cbd5e1"
      maskStrokeWidth={2}
      nodeColor={nodeColor}
      nodeClassName={getNodeClassName}
      nodeStrokeWidth={3}
      zoomable
      pannable
    />
  );
});

function Flow({ onBack, graphId }: { onBack?: () => void; graphId?: string | null }) {
  const {
    nodes,
    edges,
    onNodesChange,
    onConnect,
    onEdgesChange,
    onReconnect,
    setSimulationScreenToFlowPosition,
    setSimulationAddNode,
    topKPaths,
    isSimulating,
    presentation,
    activeTabId,
    breadcrumbGroupIds,
    presentationMode,
    expandedGroupIds,
    showImplicitDependencies,
    parameters,
    autoVerificationResults,
    focusedCanonicalNodeId,
    addEdge: addCanonicalEdge,
    attachEdgeToGroupPort,
    updateGroupPosition,
    updateScopedNodePosition,
    createManualGroup,
    setTabViewport,
    setFocusedCanonicalNodeId,
  } = useStore(
    useShallow((s) => ({
      nodes: s.nodes,
      edges: s.edges,
      onNodesChange: s.onNodesChange,
      onConnect: s.onConnect,
      onEdgesChange: s.onEdgesChange,
      onReconnect: s.onReconnect,
      setSimulationScreenToFlowPosition: s.setSimulationScreenToFlowPosition,
      setSimulationAddNode: s.setSimulationAddNode,
      topKPaths: s.topKPaths,
      isSimulating: s.isSimulating,
      presentation: s.presentation,
      activeTabId: s.activeTabId,
      breadcrumbGroupIds: s.breadcrumbGroupIds,
      presentationMode: s.presentationMode,
      expandedGroupIds: s.expandedGroupIds,
      showImplicitDependencies: s.showImplicitDependencies,
      parameters: s.parameters,
      autoVerificationResults: s.autoVerificationResults,
      focusedCanonicalNodeId: s.focusedCanonicalNodeId,
      addEdge: s.addEdge,
      attachEdgeToGroupPort: s.attachEdgeToGroupPort,
      updateGroupPosition: s.updateGroupPosition,
      updateScopedNodePosition: s.updateScopedNodePosition,
      createManualGroup: s.createManualGroup,
      setTabViewport: s.setTabViewport,
      setFocusedCanonicalNodeId: s.setFocusedCanonicalNodeId,
    }))
  );

  const { addNode } = useNodeActions();

  const [canvasMode, setCanvasMode] = useState<'pan' | 'select' | 'eraser'>('pan');
  const [showGrid, setShowGrid] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [layoutDir, setLayoutDir] = useState<'RIGHT' | 'DOWN'>('RIGHT');
  const [svgExportOpen, setSvgExportOpen] = useState(false);
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const fileMenuRef = useRef<HTMLDivElement | null>(null);
  const headerFileInputRef = useRef<HTMLInputElement | null>(null);
  const { exportGraph, importGraph } = useGraphIO();
  const { locale, setLocale } = useLocale();
  const [selectedSubgraphIds, setSelectedSubgraphIds] = useState<string[]>([]);
  const [groupingPromptOpen, setGroupingPromptOpen] = useState(false);
  const [manualGroupTitle, setManualGroupTitle] = useState("");
  const isEraserActive = canvasMode === 'eraser';

  useEffect(() => {
    if (!fileMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (fileMenuRef.current && !fileMenuRef.current.contains(e.target as globalThis.Node)) {
        setFileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFileMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [fileMenuOpen]);

  const handleToggleGrid = useCallback(() => setShowGrid((v) => !v), []);
  const handleToggleFocusMode = useCallback(() => setFocusMode((v) => !v), []);
  const handleToggleLayoutDir = useCallback(
    () => setLayoutDir((d) => (d === 'RIGHT' ? 'DOWN' : 'RIGHT')),
    []
  );
  const handleOpenSvgExport = useCallback(() => setSvgExportOpen(true), []);

  const { screenToFlowPosition, getViewport, setViewport, fitView } = useReactFlow();
  const rfStore = useStoreApi();
  const subgraphMeasuredRef = useRef<Map<string, { width: number; height: number }>>(new Map());
  const prevProjectedNodesRef = useRef<Map<string, Node>>(new Map());
  const prevProjectedNodesArrayRef = useRef<Node[]>([]);

  // Register simulation functions on mount
  useEffect(() => {
    setSimulationScreenToFlowPosition(screenToFlowPosition);
    setSimulationAddNode(addNode);
  }, [screenToFlowPosition, addNode, setSimulationScreenToFlowPosition, setSimulationAddNode]);

  const projection = useMemo(
    () =>
      buildCanvasProjection({
        nodes: nodes as any,
        edges: edges as any,
        presentation,
        activeTabId,
        breadcrumbGroupIds,
        presentationMode,
        expandedGroupIds,
        showImplicitDependencies,
        parameters,
        autoVerificationResults,
      }),
    [
      nodes,
      edges,
      presentation,
      activeTabId,
      breadcrumbGroupIds,
      presentationMode,
      expandedGroupIds,
      showImplicitDependencies,
      parameters,
      autoVerificationResults,
    ]
  );

  const projectedNodes = useMemo(() => {
    const rawList = projection.viewNodes as Node[];
    const nodeLookup = rfStore.getState().nodeLookup;
    const prevMap = prevProjectedNodesRef.current;
    const nextMap = new Map<string, Node>();
    const nextList: Node[] = new Array(rawList.length);

    for (let i = 0; i < rawList.length; i++) {
      const raw = rawList[i];
      const isSub = raw.id.startsWith(SUBGRAPH_NODE_PREFIX);
      const effectiveSelected = isSub ? selectedSubgraphIds.includes(raw.id) : raw.selected;
      const lookupMeasured = nodeLookup.get(raw.id)?.measured;
      const resolvedMeasured =
        raw.measured?.width !== undefined && raw.measured?.height !== undefined
          ? raw.measured
          : subgraphMeasuredRef.current.get(raw.id) ??
            (lookupMeasured?.width !== undefined && lookupMeasured?.height !== undefined
              ? { width: lookupMeasured.width, height: lookupMeasured.height }
              : undefined);

      const prev = prevMap.get(raw.id);
      const dataEqual = prev
        ? prev.data === raw.data ||
          (isSub && JSON.stringify(prev.data) === JSON.stringify(raw.data))
        : false;

      if (
        prev &&
        dataEqual &&
        prev.type === raw.type &&
        prev.parentId === raw.parentId &&
        prev.hidden === raw.hidden &&
        prev.selected === effectiveSelected &&
        prev.position.x === raw.position.x &&
        prev.position.y === raw.position.y &&
        prev.measured?.width === resolvedMeasured?.width &&
        prev.measured?.height === resolvedMeasured?.height
      ) {
        nextList[i] = prev;
        nextMap.set(raw.id, prev);
      } else {
        const stabilized: Node = {
          ...raw,
          ...(effectiveSelected !== undefined ? { selected: effectiveSelected } : {}),
          ...(resolvedMeasured ? { measured: resolvedMeasured } : {}),
        };
        nextList[i] = stabilized;
        nextMap.set(raw.id, stabilized);
      }
    }

    prevProjectedNodesRef.current = nextMap;
    const prevArr = prevProjectedNodesArrayRef.current;
    if (nextList.length === prevArr.length && nextList.every((n, i) => n === prevArr[i])) {
      return prevArr;
    }
    prevProjectedNodesArrayRef.current = nextList;
    return nextList;
  }, [projection.viewNodes, rfStore, selectedSubgraphIds]);

  const projectedEdges = projection.viewEdges as Edge[];
  const currentScopeKey = getProjectionScopeKey(projection.activeRootGroupId);

  const handleBeforeSwitchTab = useCallback(() => {
    try {
      const vp = getViewport();
      setTabViewport(activeTabId, vp);
    } catch {
      // Ignore if ReactFlow instance is not yet initialized
    }
  }, [activeTabId, getViewport, setTabViewport]);

  const handleResetLayoutFitView = useCallback(() => {
    requestAnimationFrame(() => {
      fitView({ padding: 0.22, minZoom: 0.2, maxZoom: 1.15, duration: 200 });
    });
  }, [fitView]);

  // Restore saved viewport when switching tabs or breadcrumbs
  useEffect(() => {
    if (focusedCanonicalNodeId) return;
    const activeTab = presentation?.views.find((v) => v.id === activeTabId);
    const savedVp = breadcrumbGroupIds.length === 0 ? activeTab?.viewport : undefined;
    const raf = requestAnimationFrame(() => {
      if (savedVp) {
        setViewport(savedVp, { duration: 150 });
      } else {
        fitView({ padding: 0.22, minZoom: 0.2, maxZoom: 1.15, duration: 200 });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [activeTabId, breadcrumbGroupIds, presentation?.views, focusedCanonicalNodeId, setViewport, fitView]);

  // Focus camera onto jumped canonical node
  useEffect(() => {
    if (!focusedCanonicalNodeId) return;
    const raf = requestAnimationFrame(() => {
      fitView({ nodes: [{ id: focusedCanonicalNodeId }], padding: 0.35, duration: 300 });
      setFocusedCanonicalNodeId(null);
    });
    return () => cancelAnimationFrame(raf);
  }, [focusedCanonicalNodeId, fitView, setFocusedCanonicalNodeId]);

  const handleCanvasNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const canonicalChanges: NodeChange[] = [];
      const isScopedView = !projection.isFullGraph && Boolean(presentation);
      let seedPositions: Record<string, { x: number; y: number }> | undefined;
      const getSeedPositions = () => {
        if (!seedPositions && isScopedView && !presentation?.scopedNodePositions?.[currentScopeKey]) {
          seedPositions = {};
          for (let j = 0; j < projectedNodes.length; j++) {
            const pn = projectedNodes[j];
            seedPositions[pn.id] = pn.position;
          }
        }
        return seedPositions;
      };

      for (let i = 0; i < changes.length; i++) {
        const ch = changes[i];
        const id = "id" in ch ? ch.id : "";
        const isSubgraph = typeof id === "string" && id.startsWith(SUBGRAPH_NODE_PREFIX);

        if (isSubgraph && ch.type === "select") {
          setSelectedSubgraphIds((prev) =>
            ch.selected
              ? prev.includes(id)
                ? prev
                : [...prev, id]
              : prev.filter((item) => item !== id)
          );
          continue;
        }

        if (isSubgraph && ch.type === "dimensions" && ch.dimensions) {
          subgraphMeasuredRef.current.set(id, {
            width: ch.dimensions.width,
            height: ch.dimensions.height,
          });
          continue;
        }

        if (ch.type === "position" && ch.position && typeof id === "string") {
          if (isScopedView) {
            updateScopedNodePosition(currentScopeKey, id, ch.position, getSeedPositions());
            continue;
          }
          if (isSubgraph) {
            updateGroupPosition(id.slice(SUBGRAPH_NODE_PREFIX.length), ch.position);
            continue;
          }
        }

        if (!isSubgraph) {
          canonicalChanges.push(ch);
        }
      }
      if (canonicalChanges.length > 0) {
        onNodesChange(canonicalChanges);
      }
    },
    [
      onNodesChange,
      updateGroupPosition,
      updateScopedNodePosition,
      projection.isFullGraph,
      presentation,
      currentScopeKey,
      projectedNodes,
    ]
  );

  const handleCanvasEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const canonicalChanges = changes.filter((ch) => {
        const id = "id" in ch ? ch.id : "";
        return (
          typeof id !== "string" ||
          (!id.startsWith(AGGREGATED_EDGE_PREFIX) && !id.startsWith(IMPLICIT_EDGE_PREFIX))
        );
      });
      if (canonicalChanges.length > 0) {
        onEdgesChange(canonicalChanges);
      }
    },
    [onEdgesChange]
  );

  const selectionInfo = useMemo(() => {
    const canonicalIds: string[] = [];
    const childGroupIds: string[] = [];
    let sumX = 0;
    let sumY = 0;
    let count = 0;

    for (let i = 0; i < projectedNodes.length; i++) {
      const n = projectedNodes[i];
      if (!n.selected || n.data?.hidden) continue;
      count++;
      sumX += n.position.x;
      sumY += n.position.y;
      if (n.id.startsWith(SUBGRAPH_NODE_PREFIX)) {
        childGroupIds.push(n.id.slice(SUBGRAPH_NODE_PREFIX.length));
      } else {
        canonicalIds.push(n.id);
      }
    }

    const suggestTitle = () => {
      if (canonicalIds.length === 0) return "Новая группа";
      const firstNode = nodes.find((n) => n.id === canonicalIds[0]);
      const raw = String(firstNode?.data?.name ?? canonicalIds[0]);
      const firstSeg = raw.split(/[_\-./]+/).filter(Boolean)[0];
      if (firstSeg && firstSeg.length >= 2 && firstSeg.length <= 18) {
        return firstSeg === firstSeg.toUpperCase()
          ? firstSeg
          : firstSeg.charAt(0).toUpperCase() + firstSeg.slice(1);
      }
      return "Новая группа";
    };

    return {
      canonicalIds,
      childGroupIds,
      count,
      centroid: count > 0 ? { x: Math.round(sumX / count), y: Math.round(sumY / count) } : undefined,
      suggestedTitle: count >= 2 ? suggestTitle() : "Новая группа",
    };
  }, [projectedNodes, nodes]);

  useEffect(() => {
    if (selectionInfo.count < 2 && groupingPromptOpen) {
      setGroupingPromptOpen(false);
    }
  }, [selectionInfo.count, groupingPromptOpen]);

  const handleConfirmManualGroup = useCallback(() => {
    const newId = createManualGroup({
      title: manualGroupTitle.trim() || selectionInfo.suggestedTitle,
      nodeIds: selectionInfo.canonicalIds,
      childGroupIds: selectionInfo.childGroupIds,
      parentGroupId: projection.isFullGraph ? undefined : projection.activeRootGroupId,
      position: selectionInfo.centroid,
    });
    if (newId) {
      toast.success("Создана новая иерархическая группа");
    }
    setGroupingPromptOpen(false);
    setSelectedSubgraphIds([]);
  }, [createManualGroup, manualGroupTitle, selectionInfo, projection.isFullGraph, projection.activeRootGroupId]);

  const focusNeighborhood = useMemo(() => {
    if (!focusMode) return null;
    const selectedIds = new Set<string>();
    for (let i = 0; i < projectedNodes.length; i++) {
      const n = projectedNodes[i];
      if (n.selected && !n.data?.hidden) selectedIds.add(n.id);
    }
    if (selectedIds.size === 0) return null;

    const neighborIds = new Set<string>(selectedIds);
    const activeEdgeIds = new Set<string>();
    for (let i = 0; i < projectedEdges.length; i++) {
      const e = projectedEdges[i];
      if (selectedIds.has(e.source) || selectedIds.has(e.target)) {
        neighborIds.add(e.source);
        neighborIds.add(e.target);
        activeEdgeIds.add(e.id);
      }
    }
    return { neighborIds, activeEdgeIds };
  }, [focusMode, projectedNodes, projectedEdges]);

  const visibleNodes = useMemo(() => {
    if (!focusNeighborhood) return projectedNodes;
    const { neighborIds } = focusNeighborhood;
    return projectedNodes.map((node) =>
      neighborIds.has(node.id)
        ? node
        : { ...node, style: { ...node.style, opacity: 0.22 } }
    );
  }, [projectedNodes, focusNeighborhood]);

  const displayedEdges = useMemo(() => {
    const hasTopK = !isSimulating && topKPaths && topKPaths.length > 0;
    if (!hasTopK && !focusNeighborhood) {
      return projectedEdges;
    }

    const topPathEdges = hasTopK ? new Set(topKPaths[0] || []) : null;
    const otherPathsEdges = hasTopK ? new Set(topKPaths.slice(1).flat()) : null;

    return projectedEdges.map((edge) => {
      let nextEdge = edge;
      if (hasTopK && topPathEdges && otherPathsEdges) {
        if (topPathEdges.has(edge.id)) {
          nextEdge = {
            ...edge,
            animated: true,
            style: { ...edge.style, strokeWidth: 4, stroke: '#ef4444' },
            zIndex: 1000,
          };
        } else if (otherPathsEdges.has(edge.id)) {
          nextEdge = {
            ...edge,
            animated: true,
            style: { ...edge.style, strokeWidth: 2, stroke: '#f97316' },
            zIndex: 900,
          };
        } else {
          nextEdge = {
            ...edge,
            style: { ...edge.style, opacity: 0.3 },
          };
        }
      }

      if (focusNeighborhood && !focusNeighborhood.activeEdgeIds.has(edge.id)) {
        nextEdge = {
          ...nextEdge,
          style: { ...nextEdge.style, opacity: 0.15 },
        };
      }
      return nextEdge;
    });
  }, [projectedEdges, topKPaths, isSimulating, focusNeighborhood]);

  const activeCanvasValue = useMemo(() => ({
    screenToFlowPosition: (pos: XYPosition) => screenToFlowPosition(pos),
    addNode: (struct: StructType, position: XYPosition) => addNode(struct, position),
  }), [screenToFlowPosition, addNode]);

  const [concreteConfigNode, setConcreteConfigNode] = useState<Node | null>(null);
  const [pendingPinConnection, setPendingPinConnection] = useState<{
    srcGroupId?: string;
    srcPortId?: string;
    tgtGroupId?: string;
    tgtPortId?: string;
    channelKind: EdgeChannelKind;
    srcCandidates: string[];
    tgtCandidates: string[];
    selectedSrc: string;
    selectedTgt: string;
  } | null>(null);

  const collectGroupMemberIds = useCallback(
    (groupId: string): string[] => {
      if (!presentation) return [];
      const out: string[] = [];
      const stack = [groupId];
      while (stack.length > 0) {
        const gid = stack.pop()!;
        const grp = presentation.groups.find((g) => g.id === gid);
        if (!grp) continue;
        out.push(...grp.nodeIds);
        presentation.groups.forEach((c) => {
          if (c.parentGroupId === gid) stack.push(c.id);
        });
      }
      return out;
    },
    [presentation]
  );

  const commitPinConnection = useCallback(
    (params: {
      srcInternalId: string;
      tgtInternalId: string;
      channelKind: EdgeChannelKind;
      srcGroupId?: string;
      srcPortId?: string;
      tgtGroupId?: string;
      tgtPortId?: string;
    }) => {
      const { srcInternalId, tgtInternalId, channelKind, srcGroupId, srcPortId, tgtGroupId, tgtPortId } =
        params;
      const edgeId = `pin-${srcInternalId}-${tgtInternalId}-${Date.now()}`;
      const edgeData: Record<string, unknown> = {
        type: "bezier",
        positionHandlers: [],
        toBeDeleted: false,
        value: 1,
        edgeBlock: channelKind === "trigger" ? "trigger" : "resource",
        edgeSubtype:
          channelKind === "probabilistic"
            ? "probabilistic"
            : channelKind === "modifier"
              ? "modifier"
              : "default",
      };
      if (channelKind === "probabilistic") {
        edgeData.probability = 1;
      }

      const newEdge: Edge = {
        id: edgeId,
        source: srcInternalId,
        target: tgtInternalId,
        type: "positionable-edge",
        markerEnd: { ...markerEnd },
        style: { stroke: "#000", strokeWidth: 2 },
        data: edgeData,
      };
      addCanonicalEdge(newEdge);

      if (srcGroupId && srcPortId) {
        attachEdgeToGroupPort(srcGroupId, srcPortId, edgeId, srcInternalId);
      }
      if (tgtGroupId && tgtPortId) {
        attachEdgeToGroupPort(tgtGroupId, tgtPortId, edgeId, tgtInternalId);
      }
      toast.success("Связь между пинами создана");
    },
    [addCanonicalEdge, attachEdgeToGroupPort]
  );

  const handleCanvasConnect = useCallback(
    (connection: Connection) => {
      const src = connection.source;
      const tgt = connection.target;
      if (!src || !tgt) return;

      const isSrcGroup = src.startsWith(SUBGRAPH_NODE_PREFIX);
      const isTgtGroup = tgt.startsWith(SUBGRAPH_NODE_PREFIX);

      if (!isSrcGroup && !isTgtGroup) {
        onConnect(connection);
        return;
      }

      const srcGroupId = isSrcGroup ? src.slice(SUBGRAPH_NODE_PREFIX.length) : undefined;
      const tgtGroupId = isTgtGroup ? tgt.slice(SUBGRAPH_NODE_PREFIX.length) : undefined;
      const srcViewNode = isSrcGroup ? projectedNodes.find((n) => n.id === src) : undefined;
      const tgtViewNode = isTgtGroup ? projectedNodes.find((n) => n.id === tgt) : undefined;
      const srcPorts = (srcViewNode?.data?.ports as PortDefinition[] | undefined) ?? [];
      const tgtPorts = (tgtViewNode?.data?.ports as PortDefinition[] | undefined) ?? [];

      const srcPort = connection.sourceHandle
        ? srcPorts.find((p) => p.id === connection.sourceHandle)
        : undefined;
      const tgtPort = connection.targetHandle
        ? tgtPorts.find((p) => p.id === connection.targetHandle)
        : undefined;

      const channelKind: EdgeChannelKind =
        srcPort?.channelKind ?? tgtPort?.channelKind ?? "resource";

      if (channelKind === "implicit_condition") {
        toast.info("Зависимости условий задаются в conditionValue ребра");
        return;
      }

      const srcCandidates = isSrcGroup
        ? srcPort && srcPort.internalNodeIds.length > 0
          ? srcPort.internalNodeIds
          : collectGroupMemberIds(srcGroupId!)
        : [src];
      const tgtCandidates = isTgtGroup
        ? tgtPort && tgtPort.internalNodeIds.length > 0
          ? tgtPort.internalNodeIds
          : collectGroupMemberIds(tgtGroupId!)
        : [tgt];

      if (srcCandidates.length === 0 || tgtCandidates.length === 0) {
        toast.error("В выбранном блоке нет узлов для соединения");
        return;
      }

      if (srcCandidates.length === 1 && tgtCandidates.length === 1) {
        commitPinConnection({
          srcInternalId: srcCandidates[0],
          tgtInternalId: tgtCandidates[0],
          channelKind,
          srcGroupId,
          srcPortId: srcPort?.id,
          tgtGroupId,
          tgtPortId: tgtPort?.id,
        });
        return;
      }

      setPendingPinConnection({
        srcGroupId,
        srcPortId: srcPort?.id,
        tgtGroupId,
        tgtPortId: tgtPort?.id,
        channelKind,
        srcCandidates,
        tgtCandidates,
        selectedSrc: srcCandidates[0],
        selectedTgt: tgtCandidates[0],
      });
    },
    [onConnect, projectedNodes, collectGroupMemberIds, commitPinConnection]
  );

  const handleNodeDoubleClick = useNodeDoubleClick(setConcreteConfigNode);

  const handleCloseConcreteConfig = useCallback(() => {
    setConcreteConfigNode(null);
    setConcreteConfigOpen(false);
  }, []);

  return (
    <ActiveCanvasProvider value={activeCanvasValue}>
      <SidebarProvider
        defaultOpen={true}
        style={SIDEBAR_PROVIDER_STYLE}
      >
        <div className="flex h-screen w-full">
          <Toolbar />
          <div className="flex flex-1 min-w-0">
            <RightSidebarProvider>
              <SidebarInset className="flex-1 overflow-hidden">
                <div className="flex h-full flex-col">
                  <header className="flex h-14 shrink-0 items-center justify-between border-b px-6 bg-white/70 backdrop-blur-md sticky top-0 z-40">
                    <div className="flex items-center gap-2">
                      <SidebarTrigger className="hover:bg-neutral-100 rounded-md" />
                      <div className="h-4 w-px bg-neutral-200 mx-1" />
                      {onBack && (
                        <Button variant="ghost" size="sm" className="h-8 px-2 text-neutral-600 hover:text-neutral-900 mr-2" onClick={onBack}>
                          <ArrowLeft className="w-4 h-4 mr-1.5" /> Dashboard
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {canvasMode === 'eraser' && (
                        <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border bg-red-50 text-red-700 border-red-200/60">
                          {locale === "ru"
                            ? "Ластик (Shift — только рёбра)"
                            : "Eraser Mode (Hold Shift for edges only)"}
                        </div>
                      )}

                      <input
                        type="file"
                        accept=".json"
                        ref={headerFileInputRef}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) importGraph(file);
                          if (e.target) e.target.value = "";
                        }}
                        className="hidden"
                      />

                      <div className="relative" ref={fileMenuRef}>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setFileMenuOpen((v) => !v)}
                          className="h-8 px-2.5 text-xs gap-1.5 bg-white text-slate-700"
                        >
                          <FileJson className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{locale === "ru" ? "Файл" : "File"}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                        </Button>

                        {fileMenuOpen && (
                          <div className="absolute right-0 top-full mt-1.5 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setFileMenuOpen(false);
                                headerFileInputRef.current?.click();
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5 text-indigo-600" />
                              <span>{locale === "ru" ? "Импорт JSON" : "Import JSON"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setFileMenuOpen(false);
                                exportGraph();
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 text-indigo-600" />
                              <span>{locale === "ru" ? "Экспорт JSON" : "Export JSON"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setFileMenuOpen(false);
                                handleOpenSvgExport();
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5 text-indigo-600" />
                              <span>
                                {locale === "ru" ? "Экспорт SVG островков" : "Export SVG Snapshots"}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocale(locale === "en" ? "ru" : "en")}
                        className="h-8 px-2 text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                        title={locale === "ru" ? "Switch to English" : "Переключить на русский"}
                      >
                        {locale === "en" ? "EN" : "RU"}
                      </Button>

                      <RightSidebarTrigger />
                    </div>
                  </header>
                  <ViewTabsBar
                    onBeforeSwitchTab={handleBeforeSwitchTab}
                    onResetLayoutAfterClear={handleResetLayoutFitView}
                  />
                  <div className="flex-1 min-h-0">
                    <div className="relative h-full w-full">
                      <ReactFlow
                        nodes={visibleNodes}
                        nodeTypes={nodeTypes}
                        edges={displayedEdges}
                        edgeTypes={edgeTypes}
                        onNodesChange={handleCanvasNodesChange}
                        onEdgesChange={handleCanvasEdgesChange}
                        onConnect={handleCanvasConnect}
                        onReconnect={onReconnect}
                        connectionMode={ConnectionMode.Loose}
                        defaultEdgeOptions={defaultEdgeOptions}
                        onNodeDoubleClick={handleNodeDoubleClick}
                        onDragOver={handleDragOver}
                        panOnDrag={canvasMode !== 'select'}
                        selectionOnDrag={canvasMode === 'select'}
                        selectionMode={SelectionMode.Partial}
                      >
                        {showGrid && (
                          <Background
                            color="#cbd5e1"
                            variant={BackgroundVariant.Dots}
                            gap={20}
                            size={1.5}
                          />
                        )}
                        <CanvasMiniMap />
                        <Controls position="bottom-right" />
                        <CanvasLegend />
                        <ActiveOverlayBanner />
                        <AggregatedEdgePopover aggregatedEdgesById={projection.aggregatedEdgesById} />
                        <SubgraphInstanceInspector />
                        <PortManagerPopover />
                        {selectionInfo.count >= 2 && !isSimulating && !isEraserActive && (
                          <Panel position="top-center" className="z-40 mt-2">
                            {!groupingPromptOpen ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  setManualGroupTitle(selectionInfo.suggestedTitle);
                                  setGroupingPromptOpen(true);
                                }}
                                className="h-8 rounded-full bg-indigo-600 px-3.5 text-xs font-medium text-white shadow-md hover:bg-indigo-700 gap-1.5"
                              >
                                <FolderPlus className="h-3.5 w-3.5" />
                                <span>Сгруппировать ({selectionInfo.count})</span>
                              </Button>
                            ) : (
                              <div className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white/95 px-2.5 py-1.5 shadow-lg backdrop-blur-md text-xs">
                                <FolderPlus className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                                <input
                                  type="text"
                                  autoFocus
                                  value={manualGroupTitle}
                                  onChange={(e) => setManualGroupTitle(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleConfirmManualGroup();
                                    if (e.key === "Escape") setGroupingPromptOpen(false);
                                  }}
                                  placeholder="Название группы..."
                                  className="h-7 w-44 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-400"
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={handleConfirmManualGroup}
                                  className="h-7 px-2.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                                >
                                  Создать
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setGroupingPromptOpen(false)}
                                  className="h-7 px-2 text-xs text-slate-500"
                                >
                                  Отмена
                                </Button>
                              </div>
                            )}
                          </Panel>
                        )}
                        {pendingPinConnection && (
                          <Panel position="top-center" className="z-50 mt-2">
                            <div className="w-[340px] rounded-xl border border-indigo-200 bg-white/95 p-3 shadow-lg backdrop-blur-md space-y-2.5 text-xs">
                              <div className="font-semibold text-slate-900">
                                Уточнить внутренние узлы связи ({pendingPinConnection.channelKind})
                              </div>
                              <div className="space-y-1">
                                <div className="text-[10px] text-slate-500">Исходящий узел</div>
                                <select
                                  value={pendingPinConnection.selectedSrc}
                                  onChange={(e) =>
                                    setPendingPinConnection((prev) =>
                                      prev ? { ...prev, selectedSrc: e.target.value } : prev
                                    )
                                  }
                                  className="w-full h-7 rounded border border-input bg-white px-2 text-xs"
                                >
                                  {pendingPinConnection.srcCandidates.map((id) => {
                                    const n = nodes.find((item) => item.id === id);
                                    return (
                                      <option key={id} value={id}>
                                        {String(n?.data?.name || id)}
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>
                              <div className="space-y-1">
                                <div className="text-[10px] text-slate-500">Целевой узел</div>
                                <select
                                  value={pendingPinConnection.selectedTgt}
                                  onChange={(e) =>
                                    setPendingPinConnection((prev) =>
                                      prev ? { ...prev, selectedTgt: e.target.value } : prev
                                    )
                                  }
                                  className="w-full h-7 rounded border border-input bg-white px-2 text-xs"
                                >
                                  {pendingPinConnection.tgtCandidates.map((id) => {
                                    const n = nodes.find((item) => item.id === id);
                                    return (
                                      <option key={id} value={id}>
                                        {String(n?.data?.name || id)}
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  className="flex-1 h-7 text-xs bg-indigo-600 hover:bg-indigo-700"
                                  onClick={() => {
                                    commitPinConnection({
                                      srcInternalId: pendingPinConnection.selectedSrc,
                                      tgtInternalId: pendingPinConnection.selectedTgt,
                                      channelKind: pendingPinConnection.channelKind,
                                      srcGroupId: pendingPinConnection.srcGroupId,
                                      srcPortId: pendingPinConnection.srcPortId,
                                      tgtGroupId: pendingPinConnection.tgtGroupId,
                                      tgtPortId: pendingPinConnection.tgtPortId,
                                    });
                                    setPendingPinConnection(null);
                                  }}
                                >
                                  Соединить
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs"
                                  onClick={() => setPendingPinConnection(null)}
                                >
                                  Отмена
                                </Button>
                              </div>
                            </div>
                          </Panel>
                        )}
                        <NodeDetailsModal />
                        {concreteConfigNode && (
                          <AbstractionConcreteConfig
                            entityNode={concreteConfigNode}
                            onClose={handleCloseConcreteConfig}
                          />
                        )}

                        <NodeLibraryPanel />
                        <ParametersPanel />

                        {isEraserActive && <Eraser />}
                        <UnifiedCanvasHud
                          canvasMode={canvasMode}
                          setCanvasMode={setCanvasMode}
                          showGrid={showGrid}
                          onToggleGrid={handleToggleGrid}
                          focusMode={focusMode}
                          onToggleFocusMode={handleToggleFocusMode}
                          layoutDir={layoutDir}
                          onToggleLayoutDir={handleToggleLayoutDir}
                          onOpenSvgExport={handleOpenSvgExport}
                        />
                        {svgExportOpen && (
                          <SvgExportDialog
                            open={svgExportOpen}
                            onOpenChange={setSvgExportOpen}
                          />
                        )}
                      </ReactFlow>
                    </div>
                  </div>
                </div>
              </SidebarInset>
              <AbstractionLibrarySidebar graphId={graphId} />
            </RightSidebarProvider>
          </div>
        </div>
      </SidebarProvider>
    </ActiveCanvasProvider>
  );
}

// Wrap the component before exporting

export default function FlowWrapper({ graphId, onBack }: { graphId?: string | null, onBack?: () => void }) {
  const { loading, saveStatus } = useGraphSync(graphId);

  useEffect(() => {
    if (saveStatus === 'saving') {
      toast.loading('Saving...', { id: 'save-toast' });
    } else if (saveStatus === 'saved') {
      toast.success('Saved', { id: 'save-toast', duration: 2000 });
    } else if (saveStatus === 'error') {
      toast.error('Save error', { id: 'save-toast', duration: 3000 });
    } else if (!saveStatus) {
      toast.dismiss('save-toast');
    }
  }, [saveStatus]);

  return (
    <ReactFlowProvider>
      {!loading && <Flow onBack={onBack} graphId={graphId} />}
    </ReactFlowProvider>
  );
}
