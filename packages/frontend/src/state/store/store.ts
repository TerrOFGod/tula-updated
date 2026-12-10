// store/index.ts
import { create } from "zustand";
import { createNodeSlice, NodeSlice } from "./slices/node-slice";
import { createEdgeSlice, EdgeSlice } from "./slices/edge-slice";
import { createDragSlice, DragSlice } from "./slices/drag-slice";
import { CanvasSlice, createCanvasSlice } from "./slices/canvas-slice";
import { AbstractionSlice, createAbstractionSlice } from "./slices/abstraction-slice";
import { VerificationSlice, createVerificationSlice } from "./slices/verification-slice";
import { SimTraceSlice, createSimTraceSlice } from "./slices/simtrace-slice";
import { ParameterSlice, createParameterSlice } from "./slices/parameter-slice";
import { ViewSlice, createViewSlice } from "./slices/view-slice";

export type StoreState =
  NodeSlice &
  EdgeSlice &
  DragSlice &
  CanvasSlice &
  AbstractionSlice &
  VerificationSlice &
  SimTraceSlice &
  ParameterSlice &
  ViewSlice;

export const useStore = create<StoreState>((...args) => ({
  ...createNodeSlice(...args),
  ...createEdgeSlice(...args),
  ...createDragSlice(...args),
  ...createCanvasSlice(...args),
  ...createAbstractionSlice(...args),
  ...createVerificationSlice(...args),
  ...createSimTraceSlice(...args),
  ...createParameterSlice(...args),
  ...createViewSlice(...args),
}));