import { markerEnd } from "@/lib/utils";
import {
  Node,
  Edge,
  Connection,
  addEdge,
  OnEdgesChange,
  applyEdgeChanges,
  MarkerType,
} from "@xyflow/react";
import { StateCreator } from "zustand";

export interface EdgeSlice {
  nodes: Node[];
  edges: Edge[];
  resolvedEdgeValues: Record<string, number>;
  setEdges: (payload: Edge[] | ((nodes: Edge[]) => Edge[])) => void;
  onConnect: (connection: Connection) => void;
  onEdgesChange: OnEdgesChange;
  addEdge: (edge: Edge) => void;
  removeEdgesById: (ids: string[]) => void;
  setResolvedEdgeValues: (values: Record<string, number>) => void;
}

export const createEdgeSlice: StateCreator<EdgeSlice> = (set, get) => ({
  nodes: [],
  edges: [],
  resolvedEdgeValues: {},

  setResolvedEdgeValues: (values) => set({ resolvedEdgeValues: values }),

  setEdges: (updater) =>
    set((state) => ({
      edges:
        typeof updater === "function"
          ? updater(state.edges)
          : updater,
    })),

  onEdgesChange: (changes) => 
    set( (state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    })),

  onConnect: (connection) => {
    const newEdge: Edge = {
      id: `${connection.source}-${connection.target}`, // consider using a more unique ID
      markerEnd: { ...markerEnd }, // копируем, чтобы случайно не мутировать оригинал
      source: connection.source,
      target: connection.target,
      type: "positionable-edge", // ← changed from 'erasable-edge'
      style: { stroke: "#000", strokeWidth: 2 },
      data: {
        type: "bezier", // default path style
        positionHandlers: [], // empty list for handlers
        toBeDeleted: false, // flag for erasable effect
        value: 1, // default value for the edge
      },
    };
    set({ edges: addEdge(newEdge, get().edges) });
  },

  addEdge: (edge: Edge) =>
    set((state) => ({
      edges: [...state.edges, edge],
    })),

  removeEdgesById: (ids: string[]) =>
    set((state) => ({
      edges: state.edges.filter((e) => !ids.includes(e.id)),
    })),
});