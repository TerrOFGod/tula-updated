// store/index.ts
import { create } from "zustand";
import { createNodeSlice, NodeSlice } from "./slices/node-slice";
import { createEdgeSlice, EdgeSlice } from "./slices/edge-slice";
import { createTemplateSlice, TemplateSlice } from "./slices/template-slice";
import { createDragSlice, DragSlice } from "./slices/drag-slice";
import { CanvasSlice, createCanvasSlice } from "./slices/canvas-slice";
import { AbstractionSlice, createAbstractionSlice } from "./slices/abstraction-slice";

export type StoreState =
  NodeSlice &
  EdgeSlice &
  TemplateSlice &
  DragSlice &
  CanvasSlice &
  AbstractionSlice;

export const useStore = create<StoreState>((...args) => ({
  ...createNodeSlice(...args),
  ...createEdgeSlice(...args),
  ...createTemplateSlice(...args),
  ...createDragSlice(...args),
  ...createCanvasSlice(...args),
  ...createAbstractionSlice(...args),
}));