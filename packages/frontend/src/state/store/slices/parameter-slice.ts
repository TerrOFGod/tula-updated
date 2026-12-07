import { StateCreator } from "zustand";
import { Parameter } from "@tula/shared-types";

export interface ParameterSlice {
  parameters: Parameter[];
  addParameter: (param: Parameter) => void;
  addParameters: (params: Parameter[]) => void;
  updateParameter: (id: string, updates: Partial<Parameter>) => void;
  removeParameter: (id: string) => void;
  showParamNames: boolean;
  setShowParamNames: (show: boolean) => void;
  setParameters: (params: Parameter[]) => void;
}

export const createParameterSlice: StateCreator<ParameterSlice> = (set) => ({
  parameters: [],
  showParamNames: true,
  
  addParameter: (param) =>
    set((state) => ({
      parameters: [...state.parameters, param],
    })),

  addParameters: (params) => {
    if (params.length === 0) return;
    set((state) => ({
      parameters: [...state.parameters, ...params],
    }));
  },

  updateParameter: (id, updates) =>
    set((state) => ({
      parameters: state.parameters.map((p) =>
        p.id === id ? { ...p, ...updates } as Parameter : p
      ),
    })),

  removeParameter: (id) =>
    set((state) => ({
      parameters: state.parameters.filter((p) => p.id !== id),
    })),

  setShowParamNames: (show) => set({ showParamNames: show }),
  setParameters: (params) => set({ parameters: params }),
});
