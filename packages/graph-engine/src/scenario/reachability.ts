import { ScenarioGraph } from "./parser";
import { findSCCs } from "../deadlock/tarjan";

export interface ReachabilityReport {
  reachableStates: string[];
  unreachableStates: string[];
  traps: string[]; // States that have no outgoing transitions (and aren't ending states)
  deadlocks: string[][]; // Cycles from which there is no escape (strongly connected components with no exit)
}

/**
 * Performs reachability diagnostics on a scenario graph.
 */
export function analyzeReachability(
  graph: ScenarioGraph,
  entryStateName = "Start"
): ReachabilityReport {
  const allStates = Object.keys(graph);
  
  // Set default entry state if "Start" doesn't exist, use the first key
  const startState = graph[entryStateName] ? entryStateName : allStates[0];

  const reachableStates: string[] = [];
  const unreachableStates: string[] = [];
  const traps: string[] = [];
  const deadlocks: string[][] = [];

  if (!startState) {
    return { reachableStates, unreachableStates: allStates, traps, deadlocks };
  }

  // 1. BFS to find all reachable states
  const queue: string[] = [startState];
  const visited = new Set<string>([startState]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    reachableStates.push(current);

    const choices = graph[current] || [];
    for (const choice of choices) {
      if (!visited.has(choice.target) && graph[choice.target]) {
        visited.add(choice.target);
        queue.push(choice.target);
      }
    }
  }

  // 2. Identify unreachable states
  allStates.forEach((state) => {
    if (!visited.has(state)) {
      unreachableStates.push(state);
    }
  });

  // 3. Identify traps (states with no choices / outgoing targets)
  allStates.forEach((state) => {
    const choices = graph[state] || [];
    if (choices.length === 0) {
      // If it is reachable and has no choices, it's an ending node (or a trap)
      // We flag it if its name doesn't contain end/finish/failed/win/lose keywords
      const lower = state.toLowerCase();
      const isEndingKeyword =
        lower.includes("end") ||
        lower.includes("finish") ||
        lower.includes("win") ||
        lower.includes("lose") ||
        lower.includes("fail");
      
      if (!isEndingKeyword) {
        traps.push(state);
      }
    }
  });

  // 4. Identify deadlocks (escapeless cycles) using SCC analysis on reachable states
  const reachableAdj: Record<string, string[]> = {};
  for (const state of reachableStates) {
    reachableAdj[state] = (graph[state] || []).map((choice) => choice.target);
  }

  const sccs = findSCCs(reachableAdj);
  for (const scc of sccs) {
    // Check if scc is a cycle (size > 1 OR size 1 with self loop)
    const isCycle = scc.length > 1 || (scc.length === 1 && (reachableAdj[scc[0]] || []).includes(scc[0]));
    if (!isCycle) continue;

    // Check if there is any transition to a state outside the SCC
    let hasExit = false;
    for (const node of scc) {
      const targets = reachableAdj[node] || [];
      for (const target of targets) {
        if (!scc.includes(target)) {
          hasExit = true;
          break;
        }
      }
      if (hasExit) break;
    }

    if (!hasExit) {
      deadlocks.push(scc);
    }
  }

  return {
    reachableStates,
    unreachableStates,
    traps,
    deadlocks,
  };
}
