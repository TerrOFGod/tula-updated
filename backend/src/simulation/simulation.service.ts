import { Injectable } from '@nestjs/common';
import { TreeBasedEngine } from '../core/simulation/tree/tree-engine';
import { groupTreesByPriority } from '../core/simulation/tree/tree-builder';
import { SimNode, SimEdge } from '../core/simulation/core/types';
import { TransferTreeNode } from '../core/simulation/tree/tree-types';
import { resolveEdgeValue } from '../core/simulation/utils';

// Core imports migrated from lib/
import { detectDeadlocks } from '../core/deadlock/graph';
import { runCommunityDetection } from '../core/clustering/louvain';
import { parseScenario } from '../core/scenario/parser';
import { analyzeReachability } from '../core/scenario/reachability';

import { Node, Edge } from '@xyflow/react';

@Injectable()
export class SimulationService {
  /**
   * Executes a single step of the visual graph simulation.
   * Resolves transfer trees, applies constraints, and returns state updates.
   *
   * @param nodes Current list of simulation nodes
   * @param edges Current list of simulation edges
   */
  step(nodes: SimNode[], edges: SimEdge[]) {
    const statePatches: Array<{ nodeId: string; data: any }> = [];

    const engine = new TreeBasedEngine(nodes, edges, {
      commitStore: (nodeId, data) => {
        statePatches.push({ nodeId, data });
      },
    });

    const plan = engine.step();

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
      for (const { amount, tree } of consumerMap.values()) {
        const edge = engine.getEdge(tree.edgeId);
        let limit = 1;
        if (edge) {
          limit = resolveEdgeValue(edge, engine.getEdges(), engine.getNodes());
        }
        const capped = Math.min(amount, limit);
        if (capped > 0) {
          merged.push({ ...tree, amount: capped });
        }
      }
      return merged;
    };

    const mergedTrees = mergeConsumerTrees(plan.trees);
    const groups = groupTreesByPriority(mergedTrees);

    plan.trees = mergedTrees;
    plan.groups = groups;

    if (plan.processedTrees > 0) {
      engine.executeTrees(plan.trees);
    }

    engine.advanceTime();
    const events = engine.consumeEvents();

    const resolvedEdgeValues: Record<string, number> = {};
    const cache = new Map<string, number>();
    edges.forEach((edge) => {
      resolvedEdgeValues[edge.id] = resolveEdgeValue(edge, edges, nodes, new Set(), cache);
    });

    return {
      trees: plan.trees,
      groups: plan.groups,
      processedTrees: plan.processedTrees,
      statePatches,
      events,
      time: engine.getTime(),
      resolvedEdgeValues,
    };
  }

  /**
   * Identifies potential deadlocks (strongly connected components) in the graph structure.
   *
   * @param nodes React canvas nodes
   * @param edges React canvas edges
   */
  detectDeadlocks(nodes: Node[], edges: Edge[]) {
    const result = detectDeadlocks(nodes, edges);
    return {
      cycles: result.cycles,
      deadlockedNodeIds: Array.from(result.deadlockedNodeIds),
      deadlockedEdgeIds: Array.from(result.deadlockedEdgeIds),
    };
  }

  /**
   * Detects communities/clusters of closely related nodes using the Louvain algorithm.
   *
   * @param nodes React canvas nodes
   * @param edges React canvas edges
   */
  computeModularity(nodes: Node[], edges: Edge[]) {
    const clusters = runCommunityDetection(nodes, edges);
    return { clusters };
  }

  /**
   * Parses the scenario script DSL and analyzes state reachability.
   *
   * @param nodes React canvas nodes
   * @param edges React canvas edges
   * @param scenarioScript Scenario DSL code
   */
  analyzeScenario(nodes: Node[], edges: Edge[], scenarioScript: string) {
    const graph = parseScenario(scenarioScript);
    const results = analyzeReachability(graph);
    return results;
  }

  /**
   * Simulates the graph trajectory for a specified number of steps,
   * returning pool value histories for charting/time series analysis.
   *
   * @param nodes Current list of simulation nodes
   * @param edges Current list of simulation edges
   * @param steps Total steps to simulate (default 30)
   */
  run(nodes: SimNode[], edges: SimEdge[], steps = 30) {
    const engine = new TreeBasedEngine(nodes, edges);
    const poolNodes = nodes.filter((n) => n.type === "pool" || n.data?.struct === "pool");
    const data: Record<string, number | string | boolean | undefined>[] = [];

    const getPoolValue = (nodeId: string): number => {
      const state = engine.getNodeState(nodeId);
      return state?.type === "pool" ? state.value : 0;
    };

    for (let s = 0; s <= steps; s++) {
      const entry: Record<string, number | string | boolean | undefined> = { step: s };
      poolNodes.forEach((node) => {
        const nodeName = String(node.data?.name || node.data?.label || node.id);
        entry[nodeName] = getPoolValue(node.id);
      });
      data.push(entry);

      if (s < steps) {
        const stepResult = engine.step();
        engine.executeTrees(stepResult.trees);
        engine.advanceTime();
      }
    }
    return { data };
  }
}
