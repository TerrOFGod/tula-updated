import { Injectable } from '@nestjs/common';
import { TreeBasedEngine } from '@tula/simulation-engine';
import { groupTreesByPriority } from '@tula/simulation-engine';
import { SimNode, SimEdge } from '@tula/simulation-engine';
import { TransferTreeNode } from '@tula/simulation-engine';
import { resolveEdgeValue } from '@tula/simulation-engine';

// Core imports migrated from lib/
import { detectDeadlocks } from '@tula/graph-engine';
import { runCommunityDetection } from '@tula/graph-engine';
import { parseScenario } from '@tula/graph-engine';
import { analyzeReachability } from '@tula/graph-engine';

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
  step(nodes: SimNode[], edges: SimEdge[], mode?: 'turn' | 'micro', limit?: number, pendingTasks?: any[]) {
    const statePatches: Array<{ nodeId: string; data: any }> = [];

    const engine = new TreeBasedEngine(nodes, edges, {
      commitStore: (nodeId, data) => {
        statePatches.push({ nodeId, data });
      },
    });

    const plan = engine.step({
      nodes,
      edges,
      mode,
      limit,
      pendingTasks
    });
    console.log(`[BACKEND SIMULATION] Step executed. Found ${plan.trees.length} trees. Missed edges: ${plan.missedEdges?.length || 0}`);
    console.log(`[BACKEND SIMULATION] Trees detail:`, JSON.stringify(plan.trees.map(t => ({ id: t.id, amount: t.amount, isTrigger: t.isTrigger, children: t.children?.map(c => ({ id: c.id, amount: c.amount, edgeId: c.edgeId })) })), null, 2));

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
      console.log(`[Simulation Debug] Processed trees: ${plan.processedTrees}`);
      console.dir(plan.trees, { depth: null, colors: true });
      engine.executeTrees(plan.trees);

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
      
      plan.trees = removeAbortedTrees(plan.trees);
      plan.groups = groupTreesByPriority(plan.trees);
      if (abortedEdges.length > 0) {
        plan.missedEdges = [...(plan.missedEdges || []), ...abortedEdges];
      }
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
      missedEdges: plan.missedEdges,
      pendingTasks: plan.pendingTasks,
    };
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
