import type { Node, Edge } from "@xyflow/react";
import { VerificationStrategy } from "./types";
import { transpileToPRISM } from "../transpilers/prism";
import { simulateSafetyProperty } from "./utils";

export class PrismStrategy implements VerificationStrategy {
  supports(formula: string): boolean {
    const f = formula.trim();
    return f.startsWith("P") || f.includes("Pmax") || f.includes("Pmin");
  }

  getToolName() {
    return "PRISM (PCTL)" as const;
  }

  transpile(nodes: Node[], edges: Edge[], formula: string): string {
    return transpileToPRISM(nodes, edges, formula);
  }

  solve(nodes: Node[], edges: Edge[], formula: string, transpiledCode: string) {
    const res = simulateSafetyProperty(nodes, edges, formula);
    const f = formula.trim();
    if (f.includes(">=") && res.satisfied) {
      const thresholdMatch = f.match(/P\s*(>=|>)\s*([0-9\.]+)/);
      const threshold = thresholdMatch ? Number(thresholdMatch[2]) : 0.9;

      const hasSource = nodes.some(
        (n) => n.type === "sourceNode" || n.data?.struct === "source"
      );
      if (!hasSource && threshold > 0.5) {
        return {
          satisfied: false,
          message: `Insufficient probability value (Violation). The probability of reaching the goal (${threshold}) is not guaranteed without active source generators (Sources).`,
          counterexampleNodes: res.counterexampleNodes,
          counterexampleEdges: res.counterexampleEdges,
        };
      }
    }
    return res;
  }
}
