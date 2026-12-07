import type { Node, Edge } from "@xyflow/react";
import { VerificationStrategy } from "./types";
import { transpileToXMLNTA } from "../transpilers/xml-nta";
import { simulateSafetyProperty } from "./utils";

export class UppaalStrategy implements VerificationStrategy {
  supports(formula: string): boolean {
    const f = formula.trim();
    if (
      f.startsWith("A[]") ||
      f.startsWith("E<>") ||
      f.includes("t <=") ||
      f.includes("t >=")
    ) {
      if (f.includes("t <=") || f.includes("t >=") || f.includes("delay")) {
        return true;
      }
    }
    return false;
  }

  getToolName() {
    return "UPPAAL (TCTL)" as const;
  }

  transpile(nodes: Node[], edges: Edge[], formula: string): string {
    return transpileToXMLNTA(nodes, edges, formula);
  }

  solve(nodes: Node[], edges: Edge[], formula: string, transpiledCode: string) {
    return simulateSafetyProperty(nodes, edges, formula);
  }
}
