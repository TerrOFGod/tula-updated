import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
} from "react";
import { Edge, Node } from "@xyflow/react";

type NodeEditorContextValue = {
  isTemplateEditor: boolean;

  getNodes: () => Node[];

  updateNodeData: (
    nodeId: string,
    data: Record<string, unknown>,
  ) => void;

  updateNodeName: (nodeId: string, name: string) => void;

  deleteNode: (nodeId: string) => void;

  setNodes?: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges?: React.Dispatch<React.SetStateAction<Edge[]>>;
};

const NodeEditorContext =
  createContext<NodeEditorContextValue | null>(null);

export const useNodeEditor = () => useContext(NodeEditorContext);

type Props = {
  nodes: Node[];
  edges: Edge[];

  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;

  children: React.ReactNode;
};

export const NodeEditorProvider: React.FC<Props> = ({
  nodes,
  edges,
  setNodes,
  setEdges,
  children,
}) => {
  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;
  const getNodes = useCallback(() => nodesRef.current, []);
  const updateNodeData = useCallback(
    (nodeId: string, data: Record<string, unknown>) => {
      setNodes((prev) =>
        prev.map((node) => {
          if (node.id !== nodeId) return node;

          const isPool = node.type === "poolNode" || node.data?.struct === "pool";
          const syncedData = { ...data };
          
          if (isPool) {
            if (syncedData.value !== undefined) {
              syncedData.label = String(syncedData.value);
            } else if (syncedData.initialValue !== undefined) {
              syncedData.value = syncedData.initialValue;
              syncedData.label = String(syncedData.initialValue);
            } else if (syncedData.label !== undefined) {
              const num = Number(syncedData.label);
              if (!isNaN(num)) {
                syncedData.value = num;
              }
            }
          }

          return {
            ...node,
            data: {
              ...node.data,
              ...syncedData,
            },
          };
        }),
      );
    },
    [setNodes],
  );

  const updateNodeName = useCallback(
    (nodeId: string, name: string) => {
      setNodes((prev) =>
        prev.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  name,
                },
              }
            : node,
        ),
      );
    },
    [setNodes],
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((prev) =>
        prev.filter((node) => node.id !== nodeId),
      );

      setEdges((prev) =>
        prev.filter(
          (edge) =>
            edge.source !== nodeId &&
            edge.target !== nodeId,
        ),
      );
    },
    [setNodes, setEdges],
  );

  const value = useMemo<NodeEditorContextValue>(
    () => ({
      isTemplateEditor: true,
      getNodes,
      updateNodeData,
      updateNodeName,
      deleteNode,
      setNodes,
      setEdges,
    }),
    [
      getNodes,
      updateNodeData,
      updateNodeName,
      deleteNode,
      setNodes,
      setEdges,
    ],
  );

  return (
    <NodeEditorContext.Provider value={value}>
      {children}
    </NodeEditorContext.Provider>
  );
};