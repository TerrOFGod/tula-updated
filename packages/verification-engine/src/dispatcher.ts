import type { Node, Edge } from "@xyflow/react";
import { VerificationRegistry } from "./registry";

export interface VerificationResult {
  tool: "SPIN (LTL)" | "NuSMV (CTL)" | "PRISM (PCTL)" | "UPPAAL (TCTL)";
  code: string;
  satisfied: boolean;
  message: string;
  counterexampleNodes?: string[];
  counterexampleEdges?: string[];
}

/**
 * Dispatches a verification request by analyzing the formula syntax,
 * selecting the target model checker, transpiling the graph, and simulating the result.
 */
export function dispatchVerification(
  nodes: Node[],
  edges: Edge[],
  formula: string
): VerificationResult {
  const registry = VerificationRegistry.getInstance();
  const strategy = registry.getStrategyForFormula(formula);

  const tool = strategy.getToolName();
  const code = strategy.transpile(nodes, edges, formula);
  const solveResult = strategy.solve(nodes, edges, formula, code);

  return {
    tool,
    code,
    ...solveResult,
  };
}

