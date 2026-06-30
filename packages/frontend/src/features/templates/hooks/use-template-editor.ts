import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Connection,
  Edge,
  Node,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  NodeChange,
  EdgeChange,
} from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";
import { useStore } from "@/shared/store/store";
import { nodeConfig } from "@/shared/config/node-config";
import { StructType } from '@tula/shared-types';
import {
  TemplateDefinition,
  TemplateEdge,
  TemplateNode,
} from "../model/template.types";
import { useTemplateExpander } from "./use-template-expander";

export type TemplateNodeKind = "entity" | "state" | "event" | "rule";

function defaultNodePayload(nodeTypeKey: string) {
  switch (nodeTypeKey) {
    case "source":
      return { generationRate: 1, distributionType: "deterministic", label: "Source", name: "" };
    case "pool":
      return { type: "int", range: [0, 100], initialValue: 0, value: 0, const: false, label: "0", name: "" };
    case "consumer":
      return { consumptionAmount: 1, label: "Consumer", name: "" };
    case "converter":
      return { conversionIn: 1, conversionOut: 1, label: "Converter", name: "" };
    case "gate":
      return { gateType: "probabilistic", label: "Gate", name: "" };
    case "delay":
      return { delaySteps: 1, label: "Delay", name: "" };
    case "end":
      return { endType: "win", label: "End", name: "" };
    case "trigger":
      return { triggerEvent: "", label: "Trigger", name: "" };
    case "entity":
      return { expanded: false, states: [], events: [], label: "Entity", name: "" };
    case "state":
      return { valueType: "int", range: [0, 100], initialValue: 0, label: "State", name: "" };
    case "event":
      return { requires: "", effect: "", probabilisticEffects: [], label: "Event", name: "" };
    case "rule":
      return { when: "", effect: "", label: "Rule", name: "" };
    case "operator":
      return { operator: "X", label: "Operator", name: "" };
    default:
      return { label: nodeTypeKey, name: "" };
  }
}

export const useTemplateEditor = () => {
  const templates = useStore((state) => state.templates);
  const editingTemplateId = useStore((state) => state.editingTemplateId);
  const addTemplate = useStore((state) => state.addTemplate);
  const updateTemplate = useStore((state) => state.updateTemplate);
  const closeTemplateEditor = useStore((state) => state.closeTemplateEditor);
  const setSelectedTab = useStore((state) => state.setSelectedTab);

  const { expandTemplate } = useTemplateExpander();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [nodeType, setNodeType] = useState<TemplateNodeKind>("entity");
  const [editorNodes, setEditorNodes] = useState<Node[]>([]);
  const [editorEdges, setEditorEdges] = useState<Edge[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  const loadedTemplateIdRef = useRef<string | null>(null);
  const addingRef = useRef(false);

  const loadBlank = useCallback(() => {
    setName("");
    setDescription("");
    setCategory("General");
    setNodeType("entity");
    setEditorNodes([]);
    setEditorEdges([]);
    setIsDirty(false);
  }, []);

  useEffect(() => {
    if (!editingTemplateId) {
      loadedTemplateIdRef.current = null;
      loadBlank();
      return;
    }

    if (loadedTemplateIdRef.current === editingTemplateId) return;

    const template = templates.find((t) => t.id === editingTemplateId);
    if (!template) return;

    loadedTemplateIdRef.current = editingTemplateId;
    setName(template.name);
    setDescription(template.description);
    setCategory(template.category);
    setNodeType(template.nodeType as TemplateNodeKind);
    setEditorNodes(
      template.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: { ...n.data },
        parentId: (n as Node).parentId,
        extent: (n as Node).extent,
      })),
    );
    setEditorEdges(
      template.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        type: "positionable-edge",
        data: { ...(e.data ?? {}) },
      })),
    );
    setIsDirty(false);
  }, [editingTemplateId, templates, loadBlank]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setEditorNodes((nds) => applyNodeChanges(changes, nds));
    setIsDirty(true);
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEditorEdges((eds) => applyEdgeChanges(changes, eds));
    setIsDirty(true);
  }, []);

  const onConnect = useCallback((params: Connection) => {
    setEditorEdges((eds) =>
      addEdge(
        {
          ...params,
          type: "positionable-edge",
          data: { type: "bezier", positionHandlers: [], toBeDeleted: false },
        },
        eds,
      ),
    );
    setIsDirty(true);
  }, []);

  const addNodeToTemplate = useCallback(
    (nodeTypeKey: string, position: { x: number; y: number }, node?: Node) => {
      if (addingRef.current) return;
      addingRef.current = true;

      console.log("addNodeToTemplate", nodeTypeKey, position, node);

      try {
        if (node) {
          setEditorNodes((prev) => [...prev, node]);
          setIsDirty(true);
          return;
        }

        const struct = nodeConfig[nodeTypeKey]?.struct;
        if (struct === undefined) return;

        const nodeId = nanoid();
        const entityNodeId = editorNodes.find((n) => n.type === "entityNode")?.id;

        const newNode: Node = {
          id: nodeId,
          type: `${nodeTypeKey}Node`,
          position,
          data: {
            struct,
            ...defaultNodePayload(nodeTypeKey),
          },
        };

        if (nodeTypeKey === "pool" && nodeType === "entity" && entityNodeId) {
          newNode.parentId = entityNodeId;
          newNode.extent = "parent";
          newNode.data = {
            ...newNode.data,
            parentEntityId: entityNodeId,
          };
        }

        setEditorNodes((prev) => [...prev, newNode]);
        setIsDirty(true);
      } finally {
        setTimeout(() => {
          addingRef.current = false;
        }, 100);
      }
    },
    [editorNodes, nodeType],
  );

  const deleteNodeFromTemplate = useCallback((nodeId: string) => {
    setEditorNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEditorEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));
    setIsDirty(true);
  }, []);

  const saveTemplate = useCallback(() => {
    if (!name.trim()) return;

    const templateNodes: TemplateNode[] = editorNodes.map((n) => ({
      id: n.id,
      type: n.type as string,
      struct: (n.data as { struct?: StructType })?.struct as StructType,
      position: n.position,
      data: { ...(n.data as Record<string, unknown>) },
    }));

    const templateEdges: TemplateEdge[] = editorEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      data: e.data ? { ...(e.data as Record<string, unknown>) } : undefined,
    }));

    const now = Date.now();
    const existing = editingTemplateId
      ? templates.find((t) => t.id === editingTemplateId)
      : undefined;

    const template: TemplateDefinition = {
      id: editingTemplateId || `template_${now}_${nanoid(6)}`,
      name,
      description,
      category,
      nodeType,
      icon: "Box",
      nodes: templateNodes,
      edges: templateEdges,
      inputPorts: existing?.inputPorts ?? [],
      outputPorts: existing?.outputPorts ?? [],
      parameters: existing?.parameters ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    if (editingTemplateId) updateTemplate(editingTemplateId, template);
    else addTemplate(template);

    setIsDirty(false);
    closeTemplateEditor();
    setSelectedTab("simulation");
  }, [
    name,
    description,
    category,
    nodeType,
    editorNodes,
    editorEdges,
    editingTemplateId,
    templates,
    addTemplate,
    updateTemplate,
    closeTemplateEditor,
    setSelectedTab,
  ]);

  const resetEditor = useCallback(() => {
    loadedTemplateIdRef.current = null;
    loadBlank();
  }, [loadBlank]);

  const cancel = useCallback(() => {
    resetEditor();
    closeTemplateEditor();
    setSelectedTab("simulation");
  }, [resetEditor, closeTemplateEditor, setSelectedTab]);

  const isEditing = !!editingTemplateId;

  return {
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
    resetEditor,
    cancel,
  };
};
