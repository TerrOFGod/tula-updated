import { Injectable, Inject } from '@nestjs/common';
import { SIMULATION_ENGINE_FACTORY, ISimulationEngineFactory } from '../simulation-engine.interface';
import { TargetConfig, ParameterConfig } from '../balance.types';

export interface FitnessPrecomputedContext {
  nodeParamsMap: Map<string, ParameterConfig>;
  edgeParamsMap: Map<string, ParameterConfig>;
  targetPoolIds: string[];
  targetsByStep: Map<number, TargetConfig[]>;
  effectiveSteps: number;
}

export function buildFitnessContext(
  nodes: any[],
  parameters: ParameterConfig[],
  targets: TargetConfig[],
  steps: number,
): FitnessPrecomputedContext {
  const nodeParamsMap = new Map<string, ParameterConfig>();
  const edgeParamsMap = new Map<string, ParameterConfig>();

  for (let i = 0; i < parameters.length; i++) {
    const p = parameters[i];
    if (p.type === 'sourceRate') nodeParamsMap.set(p.id, p);
    else if (p.type === 'edge') edgeParamsMap.set(p.id, p);
  }

  const targetIdSet = new Set<string>();
  let maxTargetStep = 0;
  for (let i = 0; i < targets.length; i++) {
    targetIdSet.add(targets[i].nodeId);
    if (targets[i].step > maxTargetStep) {
      maxTargetStep = targets[i].step;
    }
  }

  const targetPoolIds: string[] = [];
  const targetPoolSet = new Set<string>();
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (targetIdSet.has(node.id) && node.type?.replace(/Node$/, '').toLowerCase() === 'pool') {
      targetPoolIds.push(node.id);
      targetPoolSet.add(node.id);
    }
  }

  const effectiveSteps = targets.length > 0 ? Math.max(0, Math.min(steps, maxTargetStep)) : 0;
  const targetsByStep = new Map<number, TargetConfig[]>();
  for (let i = 0; i < targets.length; i++) {
    const tgt = targets[i];
    const stepKey = Math.max(0, Math.min(tgt.step, effectiveSteps));
    let list = targetsByStep.get(stepKey);
    if (!list) {
      list = [];
      targetsByStep.set(stepKey, list);
    }
    list.push(tgt);
  }

  return { nodeParamsMap, edgeParamsMap, targetPoolIds, targetsByStep, effectiveSteps };
}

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
    steps: number,
    precomputed?: FitnessPrecomputedContext,
  ): number {
    const ctx = precomputed ?? buildFitnessContext(nodes, parameters, targets, steps);
    const { nodeParamsMap, edgeParamsMap, targetsByStep, effectiveSteps } = ctx;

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
    let totalError = 0;

    for (let s = 0; s <= effectiveSteps; s++) {
      const stepTargets = targetsByStep.get(s);
      if (stepTargets) {
        for (let i = 0; i < stepTargets.length; i++) {
          const tgt = stepTargets[i];
          const state = engine.getNodeState(tgt.nodeId);
          const actualVal = state && state.type === 'pool' ? state.value : 0;
          totalError += Math.abs(actualVal - tgt.targetValue) * tgt.weight;
        }
      }

      if (s < effectiveSteps) {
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

    let regTerm = 0;
    for (let i = 0; i < parameters.length; i++) {
      const val = params[parameters[i].id] ?? 0;
      regTerm += Math.abs(val);
    }
    totalError += regTerm * 0.001;

    return totalError;
  }
}
