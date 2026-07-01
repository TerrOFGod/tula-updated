// store/index.ts
import { create } from "zustand";
import { createNodeSlice, NodeSlice } from "./slices/node-slice";
import { createEdgeSlice, EdgeSlice } from "./slices/edge-slice";
import { createDragSlice, DragSlice } from "./slices/drag-slice";
import { CanvasSlice, createCanvasSlice } from "./slices/canvas-slice";
import { AbstractionSlice, createAbstractionSlice } from "./slices/abstraction-slice";

export type StoreState =
  NodeSlice &
  EdgeSlice &
  DragSlice &
  CanvasSlice &
  AbstractionSlice;

export const useStore = create<StoreState>((...args) => ({
  ...createNodeSlice(...args),
  ...createEdgeSlice(...args),
  ...createDragSlice(...args),
  ...createCanvasSlice(...args),
  ...createAbstractionSlice(...args),
}));