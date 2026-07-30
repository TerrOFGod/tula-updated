import { SimEdge, NodeState } from "../../core/types";
import { NodeBehaviorEngineContext } from "../../tree/strategies/node-behavior.interface";
import { resolveParameterValue } from "./parameter-resolver";
import { Parameter } from "@tula/shared-types";

/**
 * Checks whether the condition on the edge is satisfied for the given value.
 */
export function evaluateEdgeCondition(
  edge: SimEdge,
  value: number | string,
  poolType: string,
  context?: NodeBehaviorEngineContext | {
    getNodeState: (id: string) => NodeState | undefined;
    getNode?: (id: string) => any;
    getNodesByName: (name: string) => Array<{ id: string; state: NodeState | undefined }>;
    parameters?: Parameter[];
  }
): boolean {
  if ((edge.data?.edgeSubtype as string | undefined) !== 'conditional') return true;

  const conditionVal = (edge.data?.conditionValue as string | undefined) ?? '';
  let operator = (edge.data?.conditionOperator as string | undefined) ?? '==';

  const parameters = context?.parameters || [];
  
  // Helper to get pool value for bound parameters
  const getPoolVal = (poolId: string) => {
    if (context && 'getNode' in context && context.getNode) {
      const node = context.getNode(poolId);
      if (node && (node.type === "referenceNode" || (node.data as any)?.type === "referenceNode")) {
        const targetId = node.data?.targetNodeId;
        if (targetId && typeof targetId === "string") {
          const state = context.getNodeState(targetId);
          return state && state.type === 'pool' ? state.value : 0;
        }
      }
    }
    const state = context?.getNodeState(poolId);
    return state && state.type === 'pool' ? state.value : 0;
  };

  // Check if the condition value matches a parameter entirely (for simple operators)
  const paramVal = resolveParameterValue(conditionVal, parameters, getPoolVal);

  // If complex expression (has && or variables), parse it
  if (conditionVal.includes('&&') || /[a-zA-Z_]/.test(conditionVal) && paramVal === undefined) {
    const expressions = conditionVal.split('&&').map(s => s.trim()).filter(Boolean);

    for (const expr of expressions) {
      // Regex matches: [Variable Name] [Operator] [Value]
      const match = expr.match(/^([a-zA-Z0-9_]+)\s*(==|!=|<=|>=|<|>)\s*(.+)$/);
      if (!match) {
        console.warn(`Condition Parser: Invalid expression format: "${expr}"`);
        return false;
      }

      const [, varName, op, targetStr] = match;
      let targetNum = parseFloat(targetStr);
      
      // Also try resolving targetStr as a parameter
      const targetParam = resolveParameterValue(targetStr.trim(), parameters, getPoolVal);
      if (targetParam !== undefined) targetNum = targetParam;

      let varValue: number | string | undefined;

      // Try resolving as a parameter first
      varValue = resolveParameterValue(varName, parameters, getPoolVal);

      // Check if variable is a node name and resolve it via context
      if (varValue === undefined && context && 'getNodesByName' in context) {
        const nodes = context.getNodesByName(varName);
        if (nodes.length > 0) {
          const state = nodes[0].state;
          if (state?.type === 'pool') {
            varValue = state.value;
          }
        }
      }

      // Fallback
      if (varValue === undefined) {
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
    const targetNum = paramVal !== undefined ? paramVal : parseFloat(conditionVal);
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