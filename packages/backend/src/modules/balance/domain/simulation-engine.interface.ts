import { SimNode, SimEdge } from '@tula/simulation-engine';

export interface ISimulationEngine {
  getNodeState(nodeId: string): any;
  step(req?: any): { trees: any[], pendingTasks?: any[] };
  executeTrees(trees: any[]): void;
  advanceTime(): void;
}

export const SIMULATION_ENGINE_FACTORY = 'SIMULATION_ENGINE_FACTORY';

export interface ISimulationEngineFactory {
  create(nodes: SimNode[], edges: SimEdge[]): ISimulationEngine;
}
