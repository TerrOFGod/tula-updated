export * from '@tula/shared-types';
export * from '@tula/shared-utils';
import { SimGraph } from "../core/graph";
import { TreeBuildContext as SharedTreeBuildContext } from "@tula/shared-types";
export interface EngineTreeBuildContext extends Omit<SharedTreeBuildContext, 'graph'> {
  graph: SimGraph;
  gateWaveSelections?: Map<string, string>;
  sourcesGeneratedThisTick?: Set<string>;
  nodesByNameMap?: Map<string, any[]>;
  nodeIdsByName?: Map<string, string[]>;
  allNodes?: any[];
  allEdges?: any[];
  resolveIndex?: import("@tula/shared-utils").EdgeResolveIndex;
  getPoolValueFn?: (poolId: string) => number;
  resolveParamFn?: (paramName: string) => number | undefined;
  poolNodes?: any[];
  candidateRootNodes?: any[];
  nodesWithIncomingTrigger?: Set<string>;
  nodeTypes?: Map<string, string>;
  contextWrapper?: {
    getNodeState: (id: string) => any;
    getNode: (id: string) => any;
    getNodesByName: (name: string) => Array<{ id: string; state: any }>;
    parameters?: import('@tula/shared-types').Parameter[];
  };
}