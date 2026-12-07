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
const ENDING_KEYWORD_RE = /end|finish|win|lose|fail/i;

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
  let head = 0;

  while (head < queue.length) {
    const current = queue[head++];
    reachableStates.push(current);

    const choices = graph[current] || [];
    for (let i = 0; i < choices.length; i++) {
      const target = choices[i].target;
      if (!visited.has(target) && graph[target]) {
        visited.add(target);
        queue.push(target);
      }
    }
  }

  // 2 & 3. Identify unreachable states and traps in a single pass
  for (let i = 0; i < allStates.length; i++) {
    const state = allStates[i];
    if (!visited.has(state)) {
      unreachableStates.push(state);
    }
    const choices = graph[state] || [];
    if (choices.length === 0 && !ENDING_KEYWORD_RE.test(state)) {
      traps.push(state);
    }
  }

  // 4. Identify deadlocks (escapeless cycles) using SCC analysis on reachable states
  const reachableAdj: Record<string, string[]> = {};
  for (let i = 0; i < reachableStates.length; i++) {
    const state = reachableStates[i];
    reachableAdj[state] = (graph[state] || []).map((choice) => choice.target);
  }

  const sccs = findSCCs(reachableAdj);
  for (let i = 0; i < sccs.length; i++) {
    const scc = sccs[i];
    const sccSet = new Set(scc);

    // Check if there is any transition to a state outside the SCC
    let hasExit = false;
    for (let j = 0; j < scc.length; j++) {
      const targets = reachableAdj[scc[j]] || [];
      for (let k = 0; k < targets.length; k++) {
        if (!sccSet.has(targets[k])) {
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
