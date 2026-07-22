// app/store/slices/canvas-slice.ts
import { StateCreator } from "zustand";
import { XYPosition } from "@xyflow/react";
import { StructType } from '@tula/shared-types';

export type ScreenToFlowPosition = (clientPosition: XYPosition, options?: { snapToGrid: boolean }) => XYPosition;

export interface CanvasSlice {
  // Simulation canvas
  simulationScreenToFlowPosition: ScreenToFlowPosition | null;
  simulationAddNode: ((struct: StructType, position: XYPosition) => void) | null;

  setSimulationScreenToFlowPosition: (fn: ScreenToFlowPosition | null) => void;
  setSimulationAddNode: (fn: ((struct: StructType, pos: XYPosition) => void) | null) => void;

  hoveredTriggerTargetId: string | null;
  setHoveredTriggerTargetId: (id: string | null) => void;
}

export const createCanvasSlice: StateCreator<CanvasSlice> = (set) => ({
  simulationScreenToFlowPosition: null,
  simulationAddNode: null,

  setSimulationScreenToFlowPosition: (fn) => set({ simulationScreenToFlowPosition: fn }),
  setSimulationAddNode: (fn) => set({ simulationAddNode: fn }),

  hoveredTriggerTargetId: null,
  setHoveredTriggerTargetId: (id) => set({ hoveredTriggerTargetId: id }),
});
