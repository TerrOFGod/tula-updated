// lib/active-canvas-context.tsx
import { createContext, useContext } from 'react';
import { XYPosition } from '@xyflow/react';
import { StructType } from '@tula/shared-types';

export type ActiveCanvasContextValue = {
  screenToFlowPosition: (pos: XYPosition) => XYPosition;
  addNode: (struct: StructType, position: XYPosition) => void;
};

const ActiveCanvasContext = createContext<ActiveCanvasContextValue | null>(null);

export const ActiveCanvasProvider = ActiveCanvasContext.Provider;
export const useActiveCanvas = () => {
  const ctx = useContext(ActiveCanvasContext);
  if (!ctx) throw new Error('useActiveCanvas must be used inside ActiveCanvasProvider');
  return ctx;
};
