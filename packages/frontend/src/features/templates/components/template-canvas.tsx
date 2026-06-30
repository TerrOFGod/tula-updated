"use client";

import React, { useCallback, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  useReactFlow,
  Node,
  Edge,
  Connection,
  NodeTypes,
  BackgroundVariant,
  XYPosition,
  OnNodesChange,
  OnEdgesChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { nodeTypes as globalNodeTypes } from "@/app/features/nodes";
import { edgeTypes } from "@/app/features/edges";
import { StructType } from '@tula/shared-types';
import { nanoid } from "nanoid";
import { useStore } from "@/app/store/store";
import { NodeLibraryPanel } from "../../canvas/components/node-library-panel";
import { UnifiedCanvasHud } from "../../canvas/components/unified-canvas-hud";
import { Eraser } from "../../canvas/components/eraser";

const customNodeTypes: NodeTypes = {
  ...globalNodeTypes,
};

interface TemplateCanvasProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: (params: Connection) => void;
  onAddNode: (nodeType: string, position: { x: number; y: number }) => void;
  onAddReferenceNode?: (node: Node) => void;
  onAddTemplate?: (templateId: string, position: { x: number; y: number }) => void;
  onDeleteNode: (nodeId: string) => void;
  onScreenToFlowPositionReady?: (fn: (pos: XYPosition) => XYPosition) => void;
  isEraserActive?: boolean;
  setIsEraserActive?: (active: boolean) => void;
}

export const TemplateCanvas: React.FC<TemplateCanvasProps> = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onAddNode,
  onAddReferenceNode,
  onAddTemplate,
  onScreenToFlowPositionReady,
  isEraserActive = false,
  setIsEraserActive,
}) => {
  const { screenToFlowPosition } = useReactFlow();
  const { draggedItem } = useStore();

  useEffect(() => {
    if (onScreenToFlowPositionReady) {
      onScreenToFlowPositionReady(screenToFlowPosition);
    }
  }, [screenToFlowPosition, onScreenToFlowPositionReady]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      console.log("DROP: ", draggedItem);

      if (!draggedItem) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // TEMPLATE
      if (draggedItem.type === "template") {
        onAddTemplate?.(
          (draggedItem.payload as { templateId: string }).templateId,
          position
        );
        return;
      }

      // REFERENCE POOL
      if (draggedItem.type === "reference") {
        const { poolId, poolName } = draggedItem.payload as { poolId: string; poolName: string };

        onAddReferenceNode?.({
          id: nanoid(),
          type: "referenceNode",
          position,
          data: {
            struct: StructType.Pool,
            targetNodeId: poolId,
            targetNodeName: poolName,
            label: poolName,
            name: poolName,
          },
        });

        return;
      }

      // NORMAL NODE
      onAddNode(draggedItem.type, position);
    },
    [
      draggedItem,
      screenToFlowPosition,
      onAddNode,
      onAddReferenceNode,
      onAddTemplate,
    ]
  );

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full" style={{ minHeight: 400 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={customNodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        defaultEdgeOptions={{
          type: "positionable-edge",
          style: { stroke: "#888", strokeWidth: 2 },
          data: { type: "bezier", positionHandlers: [] },
        }}
      >
        <Background variant={BackgroundVariant.Dots} gap={12} size={3} />
        <MiniMap />
        <Controls />
        {isEraserActive && <Eraser />}
        <UnifiedCanvasHud
          isEraserActive={isEraserActive}
          setIsEraserActive={setIsEraserActive || (() => {})}
        />
        <Panel position="top-right" className="bg-white p-2 rounded shadow-md">
          <div className="text-xs text-muted-foreground">
            Drag atomic nodes from the left toolbar or templates from the right sidebar.
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};
