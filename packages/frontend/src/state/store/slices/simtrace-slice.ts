import { StateCreator } from "zustand";

export interface SimTraceSlice {
  chartMode: "article_static" | "live_data";
  isSimulating: boolean;
  kSteps: number;
  nIterations: number;
  
  frequencies: Record<string, number>;
  endProbabilities: Record<string, { p_N: number; ci: number }>;
  topKPaths: Array<string[]>;
  liveAccuracyData: Array<{ N: number; correctRuns: number }>;
  liveScalabilityData: Array<{ V: number; SimTrace: number }>;

  setChartMode: (mode: "article_static" | "live_data") => void;
  setSimulating: (isSimulating: boolean) => void;
  setSimParams: (kSteps: number, nIterations: number) => void;
  setSimTraceResults: (
    frequencies: Record<string, number>,
    endProbabilities: Record<string, { p_N: number; ci: number }>,
    topKPaths: Array<string[]>,
    accuracyData: Array<{ N: number; correctRuns: number }>,
    scalabilityData: Array<{ V: number; SimTrace: number }>
  ) => void;
  clearSimTraceResults: () => void;
}

export const createSimTraceSlice: StateCreator<SimTraceSlice> = (set) => ({
  chartMode: "article_static",
  isSimulating: false,
  kSteps: 50,
  nIterations: 1000,
  
  frequencies: {},
  endProbabilities: {},
  topKPaths: [],
  liveAccuracyData: [],
  liveScalabilityData: [],

  setChartMode: (mode) => set({ chartMode: mode }),
  setSimulating: (isSimulating) => set({ isSimulating }),
  setSimParams: (kSteps, nIterations) => set({ kSteps, nIterations }),
  setSimTraceResults: (frequencies, endProbabilities, topKPaths, liveAccuracyData, liveScalabilityData) =>
    set({ frequencies, endProbabilities, topKPaths, liveAccuracyData, liveScalabilityData, isSimulating: false }),
  clearSimTraceResults: () =>
    set({ frequencies: {}, endProbabilities: {}, topKPaths: [], liveAccuracyData: [], liveScalabilityData: [], isSimulating: false }),
});
