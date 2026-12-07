import type { Node, Edge } from "@xyflow/react";
import { VerificationResult } from "../dispatcher";

export interface VerificationStrategy {
  supports(formula: string): boolean;
  getToolName(): VerificationResult["tool"];
  transpile(nodes: Node[], edges: Edge[], formula: string): string;
  solve(
    nodes: Node[],
    edges: Edge[],
    formula: string,
    transpiledCode: string
  ): Omit<VerificationResult, "tool" | "code">;
}
