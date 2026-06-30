// app/store/slices/canvas-slice.ts
import { StateCreator } from "zustand";
import { XYPosition } from "@xyflow/react";
import { StructType } from '@tula/shared-types';

export type ScreenToFlowPosition = (clientPosition: XYPosition, options?: { snapToGrid: boolean }) => XYPosition;

export interface CanvasSlice {
  // Simulation canvas
  simulationScreenToFlowPosition: ScreenToFlowPosition | null;
  simulationAddNode: ((struct: StructType, position: XYPosition) => void) | null;
  // Template canvas
  templateScreenToFlowPosition: ScreenToFlowPosition | null;
  templateAddNode: ((struct: StructType, position: XYPosition) => void) | null;

  setSimulationScreenToFlowPosition: (fn: ScreenToFlowPosition | null) => void;
  setSimulationAddNode: (fn: ((struct: StructType, pos: XYPosition) => void) | null) => void;
  setTemplateScreenToFlowPosition: (fn: ScreenToFlowPosition | null) => void;
  setTemplateAddNode: (fn: ((struct: StructType, pos: XYPosition) => void) | null) => void;

  templateExpandTemplate: ((templateId: string, position: XYPosition) => void) | null;
  setTemplateExpandTemplate: (fn: ((templateId: string, pos: XYPosition) => void) | null) => void;
}

export const createCanvasSlice: StateCreator<CanvasSlice> = (set) => ({
  simulationScreenToFlowPosition: null,
  simulationAddNode: null,
  templateScreenToFlowPosition: null,
  templateAddNode: null,
  templateExpandTemplate: null,

  setSimulationScreenToFlowPosition: (fn) => set({ simulationScreenToFlowPosition: fn }),
  setSimulationAddNode: (fn) => set({ simulationAddNode: fn }),
  setTemplateScreenToFlowPosition: (fn) => set({ templateScreenToFlowPosition: fn }),
  setTemplateAddNode: (fn) => set({ templateAddNode: fn }),
  setTemplateExpandTemplate: (fn) => set({ templateExpandTemplate: fn }),
});
