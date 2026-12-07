import { useMemo, useCallback } from "react";
import { useStore } from "@/state/store/store";
import { useNodeDetails } from "@/shared/hooks/node-details/use-node-details";
import { useNodeEditor } from "@/entities/node/context/node-editor-context";
import { buildSchema, buildContext } from "../model/node-details.model";
import { useNodeActions } from "@/entities/node/nodes/hooks/use-node-actions";

// Stable no-op functions to prevent recreation on each render
const NOOP = () => {};

export function useNodeDetailsPanel() {
  // Always call all hooks unconditionally
  const { isOpen, nodeId, nodeType, closeDetails } = useNodeDetails();
  const editorContext = useNodeEditor();
  const isTemplate = !!editorContext;

  // Global store hooks
  const globalNode = useStore((state) => (nodeId ? state.nodes.find((n) => n.id === nodeId) : undefined));
  const globalUpdateNodeData = useStore((state) => state.updateNodeData);
  const globalDeleteNode = useStore((state) => state.deleteNode);
  const globalGetNodes = useStore((state) => state.getNodes);
  const { createChildPool: globalCreateChildPool, addEventSubgraph: globalAddEventSubgraph } = useNodeActions();

  // Memoize node for template mode (avoid recomputing on every render if nodes array unchanged)
  const templateNode = useMemo(() => {
    if (!isTemplate || !editorContext || !nodeId) return null;
    const nodes = editorContext.getNodes();
    return nodes.find((n) => n.id === nodeId) || null;
  }, [isTemplate, editorContext, nodeId]);

  // Decide which values to use based on context
  const node = isTemplate ? templateNode : globalNode;
  const updateNodeData = isTemplate ? editorContext!.updateNodeData : globalUpdateNodeData;
  const deleteNode = isTemplate ? editorContext!.deleteNode : globalDeleteNode;
  const getNodes = isTemplate ? editorContext!.getNodes : globalGetNodes;

  // Stable callbacks for template mode (no-ops)
  const createChildPool = useCallback(
    isTemplate ? NOOP : globalCreateChildPool,
    [isTemplate, globalCreateChildPool]
  );
  const addEventSubgraph = useCallback(
    isTemplate ? NOOP : globalAddEventSubgraph,
    [isTemplate, globalAddEventSubgraph]
  );

  const entityNames = useMemo(() => {
    if (!isOpen) return [];
    const allNodes = getNodes();
    if (!Array.isArray(allNodes)) return [];
    return allNodes
      .filter((n) => n.type === "entityNode")
      .map((n) => ({ value: n.data?.name as string, label: n.data?.name as string }))
      .filter((o) => o.value);
  }, [isOpen, getNodes]);

  // Build the form schema (memoized)
  const schema = useMemo(
    () => buildSchema(nodeType, entityNames, node?.data?.name as string, isTemplate),
    [nodeType, entityNames, node?.data?.name, isTemplate]
  );

  // Build context for dynamic form (memoized)
  const context = useMemo(
    () =>
      buildContext(
        nodeId,
        node?.data,
        createChildPool,
        deleteNode,
        getNodes,
        addEventSubgraph,
        node?.data?.name as string,
        node?.data?.expanded as boolean ?? false
      ),
    [nodeId, node?.data, createChildPool, deleteNode, getNodes, addEventSubgraph]
  );

  const handleChange = useCallback(
    (key: string, value: unknown) => {
      if (!nodeId) return;
      const currentNode = getNodes().find((n) => n.id === nodeId);
      if (!currentNode) return;

      if (key.includes(".")) {
        const parts = key.split(".");
        const topKey = parts[0];

        const cloneAndSet = (obj: any, path: string[], val: any): any => {
          if (path.length === 0) return val;
          const currentKey = path[0];
          const nextPath = path.slice(1);

          let cloned;
          if (Array.isArray(obj)) {
            cloned = [...obj];
          } else if (typeof obj === 'object' && obj !== null) {
            cloned = { ...obj };
          } else {
            cloned = isNaN(Number(currentKey)) ? {} : [];
          }

          cloned[currentKey as keyof typeof cloned] = cloneAndSet(
            obj?.[currentKey as keyof typeof obj],
            nextPath,
            val
          );

          return cloned;
        };

        const updatedTopLevel = cloneAndSet(currentNode.data[topKey], parts.slice(1), value);
        updateNodeData(nodeId, { [topKey]: updatedTopLevel });
      } else {
        updateNodeData(nodeId, { [key]: value });
      }
    },
    [nodeId, getNodes, updateNodeData]
  );

  return {
    isOpen,
    node,
    nodeId,
    nodeType,
    schema,
    context,
    handleChange,
    closeDetails,
  };
}