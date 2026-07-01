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
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from '@/shared/ui/button';
import { Eraser } from "./components/eraser";
import { Toolbar } from "./components/toolbar";
import { useStore } from "@/state/store/store";
import { useNodeActions } from "@/entities/node/nodes/hooks/use-node-actions";
import { edgeTypes } from "@/features/edges";
import { nodeTypes, useNodeDetails } from "@/entities/node/nodes";

import { markerEnd } from '@/shared/utils';
import { NodeLibraryPanel } from "./components/node-library-panel";
import { nodeConfig } from "@/shared/config/node-config";
import { UnifiedCanvasHud } from "./components/unified-canvas-hud";
import { RightSidebarTrigger } from "./components/right-sidebar-trigger";
import { authenticatedFetch } from '@/infrastructure/api/api-client';

import { NodeDetailsModal } from "@/features/node-details/node-details-modal";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/shared/ui/sidebar';
import { RightSidebarProvider } from '@/shared/ui/right-sidebar-provider';
import { StructType } from '@tula/shared-types';
import { ActiveCanvasProvider } from '@/shared/active-canvas-context';
import { AbstractionConcreteConfig } from "@/features/abstractions/components/abstraction-concrete-config";
import { AbstractionLibrarySidebar } from "@/features/abstractions/components/abstraction-library-sidebar";
import { setConcreteConfigOpen } from '@/shared/concrete-config-guard';
import { cn } from '@/shared/utils';

const defaultEdgeOptions = {
  type: "positionable-edge",
  style: { stroke: "#000", strokeWidth: 2 },
  markerEnd: { ...markerEnd },
  reconnectable: true,
  data: {
    type: "bezier", // default path style
    positionHandlers: [], // empty list for handlers
    toBeDeleted: false, // optional, but consistent with erasable logic
    value: 1,
  },
};

const nodeColor = (node: Node) => {
  const type = node.type?.replace(/Node$/, "").toLowerCase();
  if (type && nodeConfig[type]) {
    return nodeConfig[type].color;
  }
  return "#ff0072";
};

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
  } = useStore();

  const { addNode } = useNodeActions();

  const [isEraserActive, setIsEraserActive] = useState(false);

  const { screenToFlowPosition } = useReactFlow();

  // Register simulation functions on mount
  useEffect(() => {
    setSimulationScreenToFlowPosition(screenToFlowPosition);
    setSimulationAddNode(addNode);
  }, [screenToFlowPosition, addNode, setSimulationScreenToFlowPosition, setSimulationAddNode]);

  useEffect(() => {
    const renderer = document.querySelector('.react-flow__renderer');
    const canvas = renderer?.querySelector('canvas');
    console.log('Renderer:', renderer, 'Canvas:', canvas);
  }, []);

  const visibleNodes = useMemo(
    () => nodes.filter((node) => !node.data?.hidden),
    [nodes],
  );

  const activeCanvasValue = useMemo(() => ({
    screenToFlowPosition: (pos: XYPosition) => screenToFlowPosition(pos),
    addNode: (struct: StructType, position: XYPosition) => addNode(struct, position),
  }), [screenToFlowPosition, addNode]);

  const [concreteConfigNode, setConcreteConfigNode] = useState<Node | null>(null);

  const { closeDetails, openDetails } = useNodeDetails();

  // В обработчике двойного клика или открытия деталей:
  const handleNodeDoubleClick = useCallback((event: React.MouseEvent, node: Node) => {
    if (node.type === 'entityNode' && node.data?.templateId) {
      closeDetails(); 
      setConcreteConfigNode(node);
      setConcreteConfigOpen(true);
    } else {
      // стандартное открытие details panel
      openDetails(node.id, node.type?.replace(/Node$/, '') || '');
    }
  }, [openDetails]);

  const handleCloseConcreteConfig = useCallback(() => {
    setConcreteConfigNode(null);
    setConcreteConfigOpen(false);
  }, []);

  return (
    <ActiveCanvasProvider value={activeCanvasValue}>
    <SidebarProvider
      defaultOpen={true}
      style={
        {
          "--sidebar-width": "5rem",
          "--sidebar-width-mobile": "18rem",
          "--sidebar-width-icon": "0rem",
        } as React.CSSProperties
      }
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
                      isEraserActive 
                        ? "bg-red-50 text-red-700 border-red-200/60" 
                        : "bg-indigo-50 text-indigo-700 border-indigo-200/60"
                    )}>
                      {isEraserActive ? "Eraser Mode" : "Selection Mode"}
                    </div>
                    <RightSidebarTrigger />
                  </div>
                </header>
                <div className="flex-1 min-h-0">
                  <div className="relative h-[calc(100vh-3.5rem)] w-full">
                      <ReactFlow
                      nodes={visibleNodes}
                      nodeTypes={nodeTypes}
                      edges={edges}
                      edgeTypes={edgeTypes}
                      onNodesChange={onNodesChange}
                      onEdgesChange={onEdgesChange}
                      onConnect={onConnect}
                      onReconnect={onReconnect}
                      connectionMode={ConnectionMode.Loose}
                      defaultEdgeOptions={defaultEdgeOptions}
                      onNodeDoubleClick={handleNodeDoubleClick}
                      onDragOver={(event) => event.preventDefault()}
                    >
                      <Background
                        color="skyblue"
                        variant={BackgroundVariant.Dots}
                        gap={12}
                        size={2}
                      />
                      <MiniMap
                        bgColor="#d3e3fd"
                        nodeColor={nodeColor}
                        nodeStrokeWidth={3}
                        zoomable
                        pannable
                      />
                      <Controls />
                      <NodeDetailsModal />
                      {concreteConfigNode && (
                        <AbstractionConcreteConfig
                          entityNode={concreteConfigNode}
                          onClose={handleCloseConcreteConfig}
                        />
                      )}

                      <NodeLibraryPanel />

                      {isEraserActive && <Eraser />}
                      <UnifiedCanvasHud
                        isEraserActive={isEraserActive}
                        setIsEraserActive={setIsEraserActive}
                      />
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
  const setNodes = useStore((s) => s.setNodes);
  const setEdges = useStore((s) => s.setEdges);
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const clearDeadlockHighlight = useStore((state) => state.clearDeadlockHighlight);
  const clearLouvainClustering = useStore((state) => state.clearLouvainClustering);
  const clearVerificationHighlight = useStore((state) => state.clearVerificationHighlight);
  const { addNode } = useNodeActions();
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | ''>('');

  useEffect(() => {
    if (!graphId) return;
    const loadGraph = async () => {
      setLoading(true);
      try {
        const res = await authenticatedFetch(`/api/graphs/${graphId}`);
        if (res.ok) {
          const data = await res.json();
          // Transform DB entities to React Flow nodes/edges
          const mappedNodes = data.nodes?.map((n: any) => ({
            id: n.nodeId,
            type: n.type,
            data: n.data || {},
            position: n.data?.position || { x: 0, y: 0 }
          })) || [];
          
          const mappedEdges = data.edges?.map((e: any) => ({
            id: e.edgeId,
            source: e.sourceNodeId,
            target: e.targetNodeId,
            data: e.data || {}
          })) || [];

          setNodes(mappedNodes);
          setEdges(mappedEdges);
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    loadGraph();
  }, [graphId, setNodes, setEdges]);

  // Auto-save logic
  useEffect(() => {
    if (!graphId || loading) return;

    const timeout = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        const mappedNodes = nodes.map(n => ({ id: n.id, type: n.type, data: { ...n.data, position: n.position } }));
        const mappedEdges = edges.map(e => ({ id: e.id, source: e.source, target: e.target, data: e.data }));
        const res = await authenticatedFetch(`/api/graphs/${graphId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nodes: mappedNodes, edges: mappedEdges })
        });
        if (res.ok) {
          setSaveStatus('saved');
        } else {
          setSaveStatus('error');
        }
      } catch (e) {
        setSaveStatus('error');
      }
    }, 1500);

    return () => clearTimeout(timeout);
  }, [nodes, edges, graphId, loading]);

  return (
    <ReactFlowProvider>
      {saveStatus && (
        <div className="absolute top-2 right-2 z-50 text-xs px-2 py-1 bg-white rounded-md shadow-sm border text-gray-500">
          {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'error' ? 'Save error' : 'Saved'}
        </div>
      )}
      {!loading && <Flow onBack={onBack} graphId={graphId} />}
    </ReactFlowProvider>
  );
}
