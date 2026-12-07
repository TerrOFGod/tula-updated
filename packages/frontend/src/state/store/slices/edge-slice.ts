import { markerEnd } from '@/shared/utils';
import {
  Node,
  Edge,
  Connection,
  addEdge,
  OnEdgesChange,
  applyEdgeChanges,
  MarkerType,
  reconnectEdge,
} from "@xyflow/react";
import { StateCreator } from "zustand";
import { recalculateEdgesOptimalHandles } from "../helpers";

export interface EdgeSlice {
  resolvedEdgeValues: Record<string, number>;
  setEdges: (payload: Edge[] | ((nodes: Edge[]) => Edge[])) => void;
  onConnect: (connection: Connection) => void;
  onReconnect: (oldEdge: Edge, newConnection: Connection) => void;
  onEdgesChange: OnEdgesChange;
  addEdge: (edge: Edge) => void;
  addEdges: (edges: Edge[]) => void;
  removeEdgesById: (ids: string[]) => void;
  setResolvedEdgeValues: (values: Record<string, number>) => void;
}

type EdgeSliceState = EdgeSlice & { nodes: Node[]; edges: Edge[] };

export const createEdgeSlice: StateCreator<EdgeSliceState, [], [], EdgeSlice> = (set, get) => ({
  resolvedEdgeValues: {},

  setResolvedEdgeValues: (values) => set({ resolvedEdgeValues: values }),

  setEdges: (updater) =>
    set((state) => {
      const newEdgesPayload = typeof updater === "function" ? updater(state.edges) : updater;
      // Recalculate optimal handles for the incoming edges using the current nodes in state
      const recalculatedEdges = recalculateEdgesOptimalHandles(get().nodes, newEdgesPayload);
      return { edges: recalculatedEdges };
    }),

  onEdgesChange: (changes) => 
    set( (state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    })),

  onConnect: (connection) => {
    // If we have access to nodes, we could calculate the optimal handles here,
    // but without full node bounding boxes, we can rely on React Flow's default connection 
    // or just let it use the handles the user actually dragged from/to. 
    // Since the user asked for new edges to have minimal length, we will dynamically
    // assign the closest handles if they didn't specify one, or always override it.
    
    // To accurately find optimal handles, we need the nodes.
    const nodes = get().nodes;
    const sourceNode = nodes.find(n => n.id === connection.source);
    const targetNode = nodes.find(n => n.id === connection.target);
    
    let sourceHandle = connection.sourceHandle;
    let targetHandle = connection.targetHandle;

    if (sourceNode && targetNode) {
      const dx = (targetNode.position.x) - (sourceNode.position.x);
      const dy = (targetNode.position.y) - (sourceNode.position.y);
      
      if (Math.abs(dx) > Math.abs(dy)) {
        sourceHandle = dx > 0 ? 'right' : 'left';
        targetHandle = dx > 0 ? 'left' : 'right';
      } else {
        sourceHandle = dy > 0 ? 'bottom' : 'top';
        targetHandle = dy > 0 ? 'top' : 'bottom';
      }
    }

    const isSourceTrigger = sourceNode?.type === 'triggerNode' || sourceNode?.data?.struct === 'Trigger';
    const isTargetTrigger = targetNode?.type === 'triggerNode' || targetNode?.data?.struct === 'Trigger';
    const edgeBlock = isSourceTrigger || isTargetTrigger ? "trigger" : "resource";

    const newEdge: Edge = {
      id: `${connection.source}-${sourceHandle}-${connection.target}-${targetHandle}-${Date.now()}`,
      markerEnd: { ...markerEnd },
      source: connection.source,
      target: connection.target,
      sourceHandle,
      targetHandle,
      type: "positionable-edge",
      style: { stroke: "#000", strokeWidth: 2 },
      data: {
        type: "bezier",
        positionHandlers: [],
        toBeDeleted: false,
        value: 1,
        edgeBlock,
      },
    };
    set({ edges: addEdge(newEdge, get().edges) });
  },

  onReconnect: (oldEdge, newConnection) => {
    const nodes = get().nodes;
    const sourceNode = nodes.find(n => n.id === newConnection.source);
    const targetNode = nodes.find(n => n.id === newConnection.target);
    
    let sourceHandle = newConnection.sourceHandle;
    let targetHandle = newConnection.targetHandle;

    if (sourceNode && targetNode) {
      const dx = (targetNode.position.x) - (sourceNode.position.x);
      const dy = (targetNode.position.y) - (sourceNode.position.y);
      
      if (Math.abs(dx) > Math.abs(dy)) {
        sourceHandle = dx > 0 ? 'right' : 'left';
        targetHandle = dx > 0 ? 'left' : 'right';
      } else {
        sourceHandle = dy > 0 ? 'bottom' : 'top';
        targetHandle = dy > 0 ? 'top' : 'bottom';
      }
    }
    
    set({ edges: reconnectEdge(oldEdge, { ...newConnection, sourceHandle, targetHandle }, get().edges) });
  },

  addEdge: (edge: Edge) =>
    set((state) => ({
      edges: [...state.edges, edge],
    })),

  addEdges: (newEdges: Edge[]) => {
    if (newEdges.length === 0) return;
    set((state) => ({
      edges: [...state.edges, ...newEdges],
    }));
  },

  removeEdgesById: (ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    set((state) => {
      const next = state.edges.filter((e) => !idSet.has(e.id));
      return next.length === state.edges.length ? {} : { edges: next };
    });
  },
});