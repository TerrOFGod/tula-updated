import { Injectable, Inject } from '@nestjs/common';
import { SIMULATION_ENGINE_FACTORY, ISimulationEngineFactory } from '../simulation-engine.interface';
import { TargetConfig, ParameterConfig } from '../balance.types';

@Injectable()
export class FitnessEvaluator {
  constructor(
    @Inject(SIMULATION_ENGINE_FACTORY)
    private readonly engineFactory: ISimulationEngineFactory,
  ) {}

  evaluate(
    nodes: any[],
    edges: any[],
    parameters: ParameterConfig[],
    targets: TargetConfig[],
    params: Record<string, number>,
    steps: number
  ): number {
    const nodeParamsMap = new Map<string, ParameterConfig>();
    const edgeParamsMap = new Map<string, ParameterConfig>();
    
    for (const p of parameters) {
      if (p.type === 'sourceRate') nodeParamsMap.set(p.id, p);
      else if (p.type === 'edge') edgeParamsMap.set(p.id, p);
    }

    const clonedNodes = nodes.map(n => {
      const pConfig = nodeParamsMap.get(n.id);
      if (pConfig && params[n.id] !== undefined) {
        return {
          ...n,
          data: { ...n.data, generationRate: Math.round(params[n.id]) },
        };
      }
      return n;
    });

    const clonedEdges = edges.map(e => {
      const pConfig = edgeParamsMap.get(e.id);
      if (pConfig && params[e.id] !== undefined) {
        return {
          ...e,
          data: { ...e.data, value: Math.round(params[e.id]) },
        };
      }
      return e;
    });

    const engine = this.engineFactory.create(clonedNodes, clonedEdges);
    const history: Record<string, number[]> = {};

    for (let s = 0; s <= steps; s++) {
      clonedNodes.forEach(node => {
        if (node.type?.replace(/Node$/, '').toLowerCase() === 'pool') {
          const state = engine.getNodeState(node.id);
          const val = state && state.type === 'pool' ? state.value : 0;
          if (!history[node.id]) history[node.id] = [];
          history[node.id].push(val);
        }
      });

      if (s < steps) {
        let pending: any[] = [];
        let microSteps = 0;
        do {
          const stepResult = engine.step({ mode: 'micro', pendingTasks: pending } as any);
          engine.executeTrees(stepResult.trees);
          pending = stepResult.pendingTasks || [];
          microSteps++;
        } while (pending.length > 0 && microSteps < 20);
      }
    }

    let totalError = 0;
    targets.forEach(tgt => {
      const poolHistory = history[tgt.nodeId] || [];
      const stepIndex = Math.min(tgt.step, poolHistory.length - 1);
      const actualVal = poolHistory[stepIndex] ?? 0;
      const diff = Math.abs(actualVal - tgt.targetValue);
      totalError += diff * tgt.weight;
    });

    let regTerm = 0;
    parameters.forEach(p => {
      const val = params[p.id] ?? 0;
      regTerm += Math.abs(val);
    });
    totalError += regTerm * 0.001;

    return totalError;
  }
}
