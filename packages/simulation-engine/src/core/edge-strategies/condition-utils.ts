import { SimEdge, NodeState } from "../../core/types";
import { NodeBehaviorEngineContext } from "../../tree/strategies/node-behavior.interface";

/**
 * Checks whether the condition on the edge is satisfied for the given value.
 * @param edge edge containing conditionOperator and conditionValue.
 * @param value current value of the origin pool.
 * @param poolType type of source pool ('int', 'enum', 'list').
 * @param context Engine context to resolve cross-node variables by data.name.
 */
export function evaluateEdgeCondition(
  edge: SimEdge,
  value: number | string,
  poolType: string,
  context?: NodeBehaviorEngineContext | {
    getNodeState: (id: string) => NodeState | undefined;
    getNodesByName: (name: string) => Array<{ id: string; state: NodeState | undefined }>;
  }
): boolean {
  if ((edge.data?.edgeSubtype as string | undefined) !== 'conditional') return true;

  const conditionVal = (edge.data?.conditionValue as string | undefined) ?? '';
  let operator = (edge.data?.conditionOperator as string | undefined) ?? '==';

  // If complex expression (has && or variables), parse it
  if (conditionVal.includes('&&') || /[a-zA-Z_]/.test(conditionVal)) {
    const expressions = conditionVal.split('&&').map(s => s.trim()).filter(Boolean);

    for (const expr of expressions) {
      // Regex matches: [Variable Name] [Operator] [Value]
      const match = expr.match(/^([a-zA-Z0-9_]+)\s*(==|!=|<=|>=|<|>)\s*(.+)$/);
      if (!match) {
        console.warn(`Condition Parser: Invalid expression format: "${expr}"`);
        return false;
      }

      const [, varName, op, targetStr] = match;
      const targetNum = parseFloat(targetStr);

      let varValue: number | string | undefined;

      // Check if variable is a node name and resolve it via context
      if (context && 'getNodesByName' in context) {
        const nodes = context.getNodesByName(varName);
        if (nodes.length > 0) {
          // Take the state of the first matched node
          const state = nodes[0].state;
          if (state?.type === 'pool') {
            varValue = state.value;
          }
        }
      }

      // Fallback: if varName matches origin node's name or we have no context, assume it refers to the origin `value`
      if (varValue === undefined) {
         // (Strictly we should check if varName === edge.source.data.name, but we don't have source node here directly.
         // For now, if we can't find it globally, we try to use the local `value`).
         varValue = value;
      }

      const numValue = typeof varValue === 'number' ? varValue : parseFloat(String(varValue));
      
      if (isNaN(numValue) || isNaN(targetNum)) return false;

      let exprResult = false;
      switch (op) {
        case '==': exprResult = numValue === targetNum; break;
        case '!=': exprResult = numValue !== targetNum; break;
        case '<':  exprResult = numValue < targetNum; break;
        case '<=': exprResult = numValue <= targetNum; break;
        case '>':  exprResult = numValue > targetNum; break;
        case '>=': exprResult = numValue >= targetNum; break;
      }

      if (!exprResult) return false;
    }
    return true; // All expressions passed
  }

  // Legacy behavior (Simple condition from operator dropdown)
  if (poolType === 'int') {
    const numValue = typeof value === 'number' ? value : parseFloat(value as string);
    const targetNum = parseFloat(conditionVal);
    if (isNaN(numValue) || isNaN(targetNum)) return false;
    switch (operator) {
      case '==': return numValue === targetNum;
      case '!=': return numValue !== targetNum;
      case '<':  return numValue < targetNum;
      case '<=': return numValue <= targetNum;
      case '>':  return numValue > targetNum;
      case '>=': return numValue >= targetNum;
      default: return false;
    }
  } else if (poolType === 'enum') {
    return String(value) === conditionVal;
  }
  
  return false;
}