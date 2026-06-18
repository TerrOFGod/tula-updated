import { StateCreator } from "zustand";

export interface DragItem {
  type: string;
  payload?: unknown;
}

export interface DragSlice {
  draggedItem: DragItem | null;

  startDragging: (item: DragItem) => void;
  stopDragging: () => void;
}

export const createDragSlice: StateCreator<
  DragSlice,
  [],
  [],
  DragSlice
> = (set) => ({
  draggedItem: null,

  startDragging: (item) =>
    set({
      draggedItem: item,
    }),

  stopDragging: () =>
    set({
      draggedItem: null,
    }),
});