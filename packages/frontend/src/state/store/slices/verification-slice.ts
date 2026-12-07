import { StateCreator } from "zustand";

export interface VerificationPropertyResult {
  formula: string;
  satisfied: boolean;
  message: string;
  type: 'reachability' | 'depletion' | 'overflow';
}

export interface VerificationSlice {
  autoVerificationResults: Record<string, VerificationPropertyResult[]>; // Node ID -> array of results
  setAutoVerificationResults: (nodeId: string, results: VerificationPropertyResult[]) => void;
  setAutoVerificationResultsBatch: (resultsByNode: Record<string, VerificationPropertyResult[]>) => void;
  clearAutoVerificationResults: () => void;
}

export const createVerificationSlice: StateCreator<
  VerificationSlice,
  [],
  [],
  VerificationSlice
> = (set) => ({
  autoVerificationResults: {},
  setAutoVerificationResults: (nodeId, results) =>
    set((state) => ({
      autoVerificationResults: {
        ...state.autoVerificationResults,
        [nodeId]: results,
      },
    })),
  setAutoVerificationResultsBatch: (resultsByNode) =>
    set((state) => ({
      autoVerificationResults: {
        ...state.autoVerificationResults,
        ...resultsByNode,
      },
    })),
  clearAutoVerificationResults: () =>
    set((state) =>
      Object.keys(state.autoVerificationResults).length === 0 ? {} : { autoVerificationResults: {} }
    ),
});
