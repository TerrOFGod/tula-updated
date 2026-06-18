"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ReactFlowProvider, useReactFlow, XYPosition } from "@xyflow/react";
import { Save, X } from "lucide-react";

import { useTemplateEditor, TemplateNodeKind } from "../hooks/use-template-editor";
import { useTemplateExpander } from "../hooks/use-template-expander";
import { TemplateCanvas } from "./template-canvas";
import { NodeEditorProvider } from "@/app/features/nodes/context/node-editor-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { StructType } from "shared";
import { getNodeTypeFromStruct } from "@/app/shared/config/node-config";
import { useStore } from "@/app/store/store";
import { ActiveCanvasProvider } from "@/lib/active-canvas-context";
import { NodeDetailsModal } from "@/app/features/node-details/node-details-modal";

export const TemplateEditorView = () => {
  const {
    editorNodes,
    setEditorNodes,
    editorEdges,
    setEditorEdges,
    name,
    setName,
    description,
    setDescription,
    category,
    setCategory,
    nodeType,
    setNodeType,
    isDirty,
    isEditing,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNodeToTemplate,
    deleteNodeFromTemplate,
    saveTemplate,
    cancel,
  } = useTemplateEditor();

  const setTemplateScreenToFlowPosition = useStore((state) => state.setTemplateScreenToFlowPosition);
  const setTemplateAddNode = useStore((state) => state.setTemplateAddNode);
  const setTemplateExpandTemplate = useStore((state) => state.setTemplateExpandTemplate);
  const templateScreenToFlowPositionRef = useRef<((pos: XYPosition) => XYPosition) | null>(null);

  // Register template functions when they become available
  useEffect(() => {
    if (templateScreenToFlowPositionRef.current) {
      setTemplateScreenToFlowPosition(templateScreenToFlowPositionRef.current);
    }
    setTemplateAddNode((struct: StructType, position: XYPosition) => {
      const nodeTypeKey = getNodeTypeFromStruct(struct);
      console.log("addNodeToTemplate", nodeTypeKey, position);
      if (nodeTypeKey) addNodeToTemplate(nodeTypeKey, position);
    });
    // return () => {
    //   setTemplateScreenToFlowPosition(null);
    //   setTemplateAddNode(null);
    // };
  }, [addNodeToTemplate, setTemplateAddNode, setTemplateScreenToFlowPosition]);

  // Pass a callback to TemplateCanvas to receive its screenToFlowPosition
  const handleScreenToFlowPositionReady = useCallback((fn: (pos: XYPosition) => XYPosition) => {
    templateScreenToFlowPositionRef.current = fn;
    setTemplateScreenToFlowPosition(fn);
  }, [setTemplateScreenToFlowPosition]);

  const { expandTemplate } = useTemplateExpander();

  const handleAddTemplate = useCallback(
    (templateId: string, flowPosition: { x: number; y: number }) => {
      const result = expandTemplate(templateId, flowPosition, editorNodes, editorEdges);
      setEditorNodes(result.nodes);
      setEditorEdges(result.edges);
    },
    [expandTemplate, editorNodes, editorEdges, setEditorNodes, setEditorEdges],
  );

  useEffect(() => {
    setTemplateExpandTemplate(handleAddTemplate);
    return () => setTemplateExpandTemplate(null);
  }, [expandTemplate, editorNodes, editorEdges, setEditorNodes, setEditorEdges, setTemplateExpandTemplate, handleAddTemplate]);

  const { screenToFlowPosition: stored  } = useReactFlow();

  const activeCanvasValue = useMemo(() => ({
    screenToFlowPosition: (pos: XYPosition) => stored(pos),
    addNode: (struct: StructType, position: XYPosition) => {
      // Convert struct to nodeTypeKey (e.g., StructType.Pool -> 'pool')
      const nodeTypeKey = getNodeTypeFromStruct(struct);
      if (nodeTypeKey) addNodeToTemplate(nodeTypeKey, position);
    },
  }), [stored, addNodeToTemplate]);

  const [isEraserActive, setIsEraserActive] = useState(false);
  
  return (
    <ActiveCanvasProvider value={activeCanvasValue}>
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden m-4">
        <CardHeader className="border-b px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">
                {isEditing ? "Edit Template" : "Create Template"}
              </CardTitle>
              <div className="text-xs text-muted-foreground">
                Build a reusable template and drop nested templates directly onto this canvas.
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isDirty && <span className="text-xs text-amber-600">Unsaved changes</span>}
              <Button onClick={saveTemplate} size="sm" className="gap-2">
                <Save className="h-4 w-4" />
                Save Template
              </Button>
              <Button onClick={cancel} size="sm" variant="outline" className="gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid min-h-0 flex-1 gap-4 overflow-hidden p-4 xl:grid-cols-[360px_1fr]">
          <ScrollArea className="min-h-0">
            <div className="space-y-4 pr-3">
              <div className="space-y-2">
                <Label htmlFor="template-name">Name</Label>
                <Input
                  id="template-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Template name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-category">Category</Label>
                <Input
                  id="template-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Category"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-node-type">Node Type</Label>
                <select
                  id="template-node-type"
                  value={nodeType}
                  onChange={(e) => setNodeType(e.target.value as TemplateNodeKind)}
                  className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="entity">Entity</option>
                  <option value="state">State</option>
                  <option value="event">Event</option>
                  <option value="rule">Rule</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-description">Description</Label>
                <Textarea
                  id="template-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this template does"
                  className="min-h-28"
                />
              </div>

              <Separator />
              <div className="text-xs text-muted-foreground">
                Atomic nodes from the left toolbar and templates from the right sidebar can both
                be dropped onto the editor canvas.
              </div>
            </div>
          </ScrollArea>

          <div className="flex flex-col min-h-0 overflow-hidden rounded-xl border">
            <NodeEditorProvider
              nodes={editorNodes}
              edges={editorEdges}
              setNodes={setEditorNodes}
              setEdges={setEditorEdges}
            >
              <ReactFlowProvider key="editor-flow">
                <div className="flex-1 min-h-0">
                <TemplateCanvas
                  nodes={editorNodes}
                  edges={editorEdges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onAddNode={addNodeToTemplate}
                  onAddTemplate={handleAddTemplate}
                  onDeleteNode={deleteNodeFromTemplate}
                  onScreenToFlowPositionReady={handleScreenToFlowPositionReady}
                  isEraserActive={isEraserActive}
                  setIsEraserActive={setIsEraserActive}
                />
                </div>
              </ReactFlowProvider>
              <NodeDetailsModal />
            </NodeEditorProvider>
          </div>
        </CardContent>
      </Card>
    </div>
    </ActiveCanvasProvider>
  );
};
