import type { Node, Edge } from "@xyflow/react";
import { VerificationStrategy } from "./types";
import { transpileToPromela } from "../transpilers/promela";
import { simulateSafetyProperty } from "./utils";

export class PromelaStrategy implements VerificationStrategy {
  supports(formula: string): boolean {
    const f = formula.trim();
    if (f.startsWith("P") || f.includes("Pmax") || f.includes("Pmin")) {
      return false;
    }
    if (
      f.startsWith("A[]") ||
      f.startsWith("E<>") ||
      f.includes("t <=") ||
      f.includes("t >=") ||
      f.includes("delay")
    ) {
      return false;
    }
    return true;
  }

  getToolName() {
    return "SPIN (LTL)" as const;
  }

  transpile(nodes: Node[], edges: Edge[], formula: string): string {
    return transpileToPromela(nodes, edges, formula);
  }

  solve(nodes: Node[], edges: Edge[], formula: string, transpiledCode: string) {
    return simulateSafetyProperty(nodes, edges, formula);
  }
}
