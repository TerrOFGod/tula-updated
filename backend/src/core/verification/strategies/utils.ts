import { Node, Edge } from "@xyflow/react";

export function simulateSafetyProperty(
  nodes: Node[],
  edges: Edge[],
  formula: string
) {
  let satisfied = true;
  let message = "Свойство верифицировано успешно (Satisfied).";
  const counterexampleNodes: string[] = [];
  const counterexampleEdges: string[] = [];

  const f = formula.trim();
  const match = f.match(/([a-zA-Z0-9_\.]+)\s*(>=|<=|>|<|==|!=)\s*(\d+)/);
  if (match) {
    const varName = match[1];
    const op = match[2];
    const val = Number(match[3]);

    const targetNode = nodes.find((n) => {
      const data = n.data as any;
      return (
        data?.name?.toLowerCase() === varName.toLowerCase() ||
        data?.label?.toLowerCase() === varName.toLowerCase()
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
        message = `Нарушение свойства безопасности (Violation). Значение ${varName} (${currentVal}) не соответствует условию ${op} ${val}.`;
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
