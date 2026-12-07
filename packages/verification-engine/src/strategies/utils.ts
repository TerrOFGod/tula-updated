import type { Node, Edge } from "@xyflow/react";

const CONDITION_REGEX = /([a-zA-Z0-9_\.]+)\s*(>=|<=|>|<|==|!=)\s*(\d+)/;

export function simulateSafetyProperty(
  nodes: Node[],
  edges: Edge[],
  formula: string
) {
  let satisfied = true;
  let message = "Property verified successfully (Satisfied).";
  const counterexampleNodes: string[] = [];
  const counterexampleEdges: string[] = [];

  const f = formula.trim();
  const match = f.match(CONDITION_REGEX);
  if (match) {
    const varName = match[1];
    const lowerVarName = varName.toLowerCase();
    const op = match[2];
    const val = Number(match[3]);

    const targetNode = nodes.find((n) => {
      const data = n.data as any;
      return (
        data?.name?.toLowerCase() === lowerVarName ||
        data?.label?.toLowerCase() === lowerVarName
      );
    });

    if (targetNode) {
      const data = targetNode.data as any;
      const currentVal = Number(data?.value) || Number(data?.initialValue) || 0;
      let check = false;
      switch (op) {
        case ">=":
          check = currentVal >= val;
          break;
        case "<=":
          check = currentVal <= val;
          break;
        case ">":
          check = currentVal > val;
          break;
        case "<":
          check = currentVal < val;
          break;
        case "==":
          check = currentVal === val;
          break;
        case "!=":
          check = currentVal !== val;
          break;
      }

      const isAlways = f.includes("G") || f.includes("A[]");
      if (isAlways && !check) {
        satisfied = false;
        message = `Safety property violation (Violation). Value of ${varName} (${currentVal}) does not satisfy condition ${op} ${val}.`;
        counterexampleNodes.push(targetNode.id);

        edges.forEach((edge) => {
          if (edge.target === targetNode.id) {
            counterexampleEdges.push(edge.id);
            counterexampleNodes.push(edge.source);
          }
        });
      }
    }
  }

  return { satisfied, message, counterexampleNodes, counterexampleEdges };
}
