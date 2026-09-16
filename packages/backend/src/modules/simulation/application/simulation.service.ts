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
  step(nodes: SimNode[], edges: SimEdge[], mode?: 'turn' | 'micro', limit?: number, pendingTasks?: any[], parameters?: any[]) {
    const statePatches: Array<{ nodeId: string; data: any }> = [];

    const engine = new TreeBasedEngine(nodes, edges, {
      commitStore: (nodeId, data) => {
        statePatches.push({ nodeId, data });
      },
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
    if (currentPending.length === 0) {
       currentPending = engine.peekRootTasks();
    }
    
    const events = engine.consumeEvents();
    
    const resolvedEdgeValues: Record<string, number> = {};
    const cache = new Map<string, number>();
    edges.forEach((edge) => {
      resolvedEdgeValues[edge.id] = resolveEdgeValue(edge, edges, nodes, new Set(), cache);
    });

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
    };
  }

  /**
   * Simulates the graph trajectory for a specified number of steps,
   * returning pool value histories for charting/time series analysis.
   *
   * @param nodes Current list of simulation nodes
   * @param edges Current list of simulation edges
   * @param steps Total steps to simulate (default 30)
   * @param parameters List of graph parameters
   */
  run(nodes: SimNode[], edges: SimEdge[], steps = 30, parameters: any[] = []) {
    const engine = new TreeBasedEngine(nodes, edges);
    const poolNodes = nodes.filter((n) => n.type === "pool" || String(n.data?.struct || "").toLowerCase() === "pool");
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
        const stepResult = engine.step({ nodes, edges, parameters });
        engine.executeTrees(stepResult.trees);
        engine.advanceTime();
      }
    }
    return { data };
  }
}
