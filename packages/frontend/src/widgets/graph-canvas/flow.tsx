"use client";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  Node,
  useReactFlow,
  ReactFlowProvider,
  XYPosition,
  ConnectionMode,
  SelectionMode,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import dynamic from "next/dynamic";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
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
import { RightSidebarTrigger } from "./components/right-sidebar-trigger";
import { useGraphSync } from "./hooks/use-graph-sync";
import { useNodeDoubleClick } from "@/features/node-edit/hooks/use-node-double-click";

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
    }))
  );

  const { addNode } = useNodeActions();

  const [canvasMode, setCanvasMode] = useState<'pan' | 'select' | 'eraser'>('pan');
  const [showGrid, setShowGrid] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [layoutDir, setLayoutDir] = useState<'RIGHT' | 'DOWN'>('RIGHT');
  const [svgExportOpen, setSvgExportOpen] = useState(false);
  const isEraserActive = canvasMode === 'eraser';

  const handleToggleGrid = useCallback(() => setShowGrid((v) => !v), []);
  const handleToggleFocusMode = useCallback(() => setFocusMode((v) => !v), []);
  const handleToggleLayoutDir = useCallback(
    () => setLayoutDir((d) => (d === 'RIGHT' ? 'DOWN' : 'RIGHT')),
    []
  );
  const handleOpenSvgExport = useCallback(() => setSvgExportOpen(true), []);

  const { screenToFlowPosition } = useReactFlow();

  // Register simulation functions on mount
  useEffect(() => {
    setSimulationScreenToFlowPosition(screenToFlowPosition);
    setSimulationAddNode(addNode);
  }, [screenToFlowPosition, addNode, setSimulationScreenToFlowPosition, setSimulationAddNode]);

  const focusNeighborhood = useMemo(() => {
    if (!focusMode) return null;
    const selectedIds = new Set<string>();
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.selected && !n.data?.hidden) selectedIds.add(n.id);
    }
    if (selectedIds.size === 0) return null;

    const neighborIds = new Set<string>(selectedIds);
    const activeEdgeIds = new Set<string>();
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (selectedIds.has(e.source) || selectedIds.has(e.target)) {
        neighborIds.add(e.source);
        neighborIds.add(e.target);
        activeEdgeIds.add(e.id);
      }
    }
    return { neighborIds, activeEdgeIds };
  }, [focusMode, nodes, edges]);

  const visibleNodes = useMemo(() => {
    const filtered = nodes.filter((node) => !node.data?.hidden);
    if (!focusNeighborhood) return filtered;
    const { neighborIds } = focusNeighborhood;
    return filtered.map((node) =>
      neighborIds.has(node.id)
        ? node
        : { ...node, style: { ...node.style, opacity: 0.22 } }
    );
  }, [nodes, focusNeighborhood]);

  const displayedEdges = useMemo(() => {
    const hasTopK = !isSimulating && topKPaths && topKPaths.length > 0;
    if (!hasTopK && !focusNeighborhood) {
      return edges;
    }

    const topPathEdges = hasTopK ? new Set(topKPaths[0] || []) : null;
    const otherPathsEdges = hasTopK ? new Set(topKPaths.slice(1).flat()) : null;

    return edges.map((edge) => {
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
  }, [edges, topKPaths, isSimulating, focusNeighborhood]);

  const activeCanvasValue = useMemo(() => ({
    screenToFlowPosition: (pos: XYPosition) => screenToFlowPosition(pos),
    addNode: (struct: StructType, position: XYPosition) => addNode(struct, position),
  }), [screenToFlowPosition, addNode]);

  const [concreteConfigNode, setConcreteConfigNode] = useState<Node | null>(null);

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
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors duration-300",
                        canvasMode === 'eraser'
                          ? "bg-red-50 text-red-700 border-red-200/60"
                          : canvasMode === 'select'
                          ? "bg-amber-50 text-amber-700 border-amber-200/60"
                          : "bg-indigo-50 text-indigo-700 border-indigo-200/60"
                      )}>
                        {canvasMode === 'eraser' ? "Eraser Mode (Hold Shift for edges only)" : canvasMode === 'select' ? "Selection Mode" : "Pan Mode"}
                      </div>
                      <RightSidebarTrigger />
                    </div>
                  </header>
                  <div className="flex-1 min-h-0">
                    <div className="relative h-[calc(100vh-3.5rem)] w-full">
                      <ReactFlow
                        nodes={visibleNodes}
                        nodeTypes={nodeTypes}
                        edges={displayedEdges}
                        edgeTypes={edgeTypes}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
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
import { toast } from "sonner";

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
