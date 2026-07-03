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
  clearAutoVerificationResults: () =>
    set(() => ({ autoVerificationResults: {} })),
});
