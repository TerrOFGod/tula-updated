import { Injectable } from '@nestjs/common';
import {
  TreeBasedEngine,
  groupTreesByPriority,
  SimNode,
  SimEdge,
  TransferTreeNode,
  resolveRandomProvider,
  applyStatePatchesToSimNodes,
  collectPoolSnapshot,
  stepUntilBoundaryFast,
  runTicksFast,
} from '@tula/simulation-engine';
import {
  LogicalTickResult,
  RngConfig,
  RunTicksResult,
  TickBoundaryConfig,
} from '@tula/shared-types';
import { resolveAllEdgeValues, resolveEdgeValue } from '@tula/shared-utils';

@Injectable()
export class SimulationService {
  /**
   * Executes a single step of the visual graph simulation.
   * Resolves transfer trees, applies constraints, and returns state updates.
   *
   * @param nodes Current list of simulation nodes
   * @param edges Current list of simulation edges
   */
  step(
    nodes: SimNode[],
    edges: SimEdge[],
    mode?: 'turn' | 'micro',
    limit?: number,
    pendingTasks?: any[],
    parameters?: any[],
    rng?: RngConfig,
  ) {
    const statePatches: Array<{ nodeId: string; data: any }> = [];
    const { random, getState } = resolveRandomProvider(rng);

    const engine = new TreeBasedEngine(nodes, edges, {
      commitStore: (nodeId, data) => {
        statePatches.push({ nodeId, data });
      },
      random,
    });

    const mergeConsumerTrees = (trees: TransferTreeNode[]): TransferTreeNode[] => {
      const consumerMap = new Map<string, { amount: number; tree: TransferTreeNode }>();
      const otherTrees: TransferTreeNode[] = [];

      for (const tree of trees) {
        if (tree.targetType === 'consumer') {
          const key = `${tree.sourceId}->${tree.targetId}`;
          const existing = consumerMap.get(key);
          if (existing) {
            existing.amount += tree.amount;
          } else {
            consumerMap.set(key, { amount: tree.amount, tree: { ...tree } });
          }
        } else {
          otherTrees.push(tree);
        }
      }

      const merged: TransferTreeNode[] = [...otherTrees];
      const resolveIndex = engine.getResolveIndex();
      for (const { amount, tree } of consumerMap.values()) {
        const edge = engine.getEdge(tree.edgeId);
        let limit = 1;
        if (edge) {
          limit = resolveEdgeValue(edge, engine.getEdges(), engine.getNodes(), undefined, undefined, undefined, resolveIndex);
        }
        const capped = Math.min(amount, limit);
        if (capped > 0) {
          merged.push({ ...tree, amount: capped });
        }
      }
      return merged;
    };

    const plan = engine.step({
      nodes,
      edges,
      mode: 'micro',
      limit: 1,
      pendingTasks: pendingTasks || [],
      parameters: parameters || [],
    });
    
    const mergedTrees = mergeConsumerTrees(plan.trees);
    let allTrees: TransferTreeNode[] = [];
    let allMissedEdges: string[] = plan.missedEdges ? [...plan.missedEdges] : [];
    
    if (plan.processedTrees > 0) {
      engine.executeTrees(mergedTrees);

      // After executing trees, the state has changed. We MUST re-evaluate root tasks on every micro-step,
      // because conditions might only be true temporarily (e.g. before a token is consumed).
      const newRootTasks = engine.peekRootTasks();
      const existingTaskIds = new Set(plan.pendingTasks?.map(t => `${t.sourceId}->${t.targetId}`) || []);
      
      if (!plan.pendingTasks) plan.pendingTasks = [];
      
      for (const task of newRootTasks) {
        if (!existingTaskIds.has(`${task.sourceId}->${task.targetId}`)) {
          plan.pendingTasks.push(task);
        }
      }

      // Filter out trees that were aborted during lazy evaluation
      const abortedEdges: string[] = [];
      const removeAbortedTrees = (trees: TransferTreeNode[]): TransferTreeNode[] => {
        return trees
          .filter(tree => {
            if (tree.aborted) {
              if (tree.edgeId) abortedEdges.push(tree.edgeId);
              return false;
            }
            return true;
          })
          .map(tree => ({
            ...tree,
            children: removeAbortedTrees(tree.children)
          }));
      };
      
      allTrees = removeAbortedTrees(mergedTrees);
      
      if (abortedEdges.length > 0) {
        allMissedEdges.push(...abortedEdges);
      }
    }
    
    // In all modes, if the turn is over, peek the next root tasks to highlight starting positions
    let currentPending = plan.pendingTasks || [];
    if (currentPending.length === 0 && plan.processedTrees === 0) {
       currentPending = engine.peekRootTasks();
    }
    
    const events = engine.consumeEvents();
    
    const resolvedEdgeValues: Record<string, number> = {};
    const resolvedMap = resolveAllEdgeValues(edges as any, nodes as any);
    for (const [edgeId, val] of resolvedMap.entries()) {
      resolvedEdgeValues[edgeId] = val;
    }

    const finalGroups = groupTreesByPriority(allTrees);

    return {
      trees: allTrees,
      groups: finalGroups,
      processedTrees: allTrees.length,
      statePatches,
      events,
      time: engine.getTime(),
      resolvedEdgeValues,
      missedEdges: allMissedEdges,
      pendingTasks: currentPending,
      rngState: getState ? getState() : undefined,
    };
  }

  /**
   * Executes a sequence of standard micro-steps via `step()` semantics until a
   * declarative tick boundary or component exit condition is reached, reusing
   * a single `TreeBasedEngine` instance across micro-steps.
   */
  stepUntilBoundary(options: {
    nodes: SimNode[];
    edges: SimEdge[];
    pendingTasks?: any[];
    parameters?: any[];
    rng?: RngConfig;
    boundary?: TickBoundaryConfig;
    componentNodeIds?: string[];
  }): LogicalTickResult {
    return stepUntilBoundaryFast(options);
  }

  /**
   * Executes multiple logical ticks sequentially on top of `stepUntilBoundaryFast`,
   * preserving `pendingTasks` and `rngState` across ticks.
   */
  runTicks(options: {
    nodes: SimNode[];
    edges: SimEdge[];
    ticks?: number;
    pendingTasks?: any[];
    parameters?: any[];
    rng?: RngConfig;
    boundary?: TickBoundaryConfig;
    targetTickValue?: number;
    recordFlowStats?: boolean;
  }): RunTicksResult {
    return runTicksFast(options);
  }

  /**
   * Simulates the graph trajectory for a specified number of steps or logical ticks,
   * returning pool value histories for charting/time series analysis.
   */
  run(
    nodes: SimNode[],
    edges: SimEdge[],
    steps = 30,
    parameters: any[] = [],
    options?: {
      scale?: 'micro' | 'logicalTick';
      boundary?: TickBoundaryConfig;
      rng?: RngConfig;
    },
  ) {
    if (options?.scale === 'logicalTick') {
      const res = this.runTicks({
        nodes,
        edges,
        ticks: steps,
        parameters,
        boundary: options.boundary,
        rng: options.rng,
      });
      return {
        data: res.data,
        ticksExecuted: res.ticksExecuted,
        microStepsExecuted: res.microStepsExecuted,
        rngState: res.rngState,
      };
    }

    let currentNodes = nodes;
    let currentPendingTasks: any[] = [];
    let currentRng = options?.rng ? { ...options.rng } : undefined;
    const data: Record<string, number | string | boolean | undefined>[] = [];

    for (let s = 0; s <= steps; s++) {
      data.push({ step: s, ...collectPoolSnapshot(currentNodes) });

      if (s < steps) {
        const stepRes = this.step(
          currentNodes,
          edges,
          'micro',
          1,
          currentPendingTasks,
          parameters,
          currentRng,
        );
        currentNodes = applyStatePatchesToSimNodes(currentNodes, stepRes.statePatches);
        currentPendingTasks = stepRes.pendingTasks ?? [];
        if (currentRng?.useSeed && stepRes.rngState) {
          currentRng = { ...currentRng, state: stepRes.rngState };
        }
      }
    }
    return {
      data,
      rngState: currentRng?.useSeed ? currentRng.state : undefined,
    };
  }
}
