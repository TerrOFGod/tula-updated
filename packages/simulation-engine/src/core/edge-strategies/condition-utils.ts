import { SimEdge, NodeState } from "../../core/types";
import { NodeBehaviorEngineContext } from "../../tree/strategies/node-behavior.interface";
import { resolveParameterValue } from "./parameter-resolver";
import { Parameter } from "@tula/shared-types";
import { evaluate } from "mathjs";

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
    try {
      const scope: Record<string, number> = {};
      
      // Populate scope with parameters
      for (const p of parameters) {
         const pVal = resolveParameterValue(p.id, parameters, getPoolVal);
         if (pVal !== undefined) scope[p.name] = pVal;
      }

      // Populate scope with nodes by name and fallback to 'value'
      const words = conditionVal.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
      for (const word of words) {
         if (['and', 'or', 'true', 'false', 'mod', 'not', 'in'].includes(word)) continue;

         if (scope[word] === undefined) {
            let found = false;
            if (context && 'getNodesByName' in context) {
               const nodes = context.getNodesByName(word);
               if (nodes.length > 0) {
                 const state = nodes[0].state;
                 if (state?.type === 'pool') {
                   scope[word] = state.value;
                   found = true;
                 }
               }
            }
            if (!found) {
               // Fallback to the edge/source value for unknown variables
               scope[word] = typeof value === 'number' ? value : parseFloat(String(value)) || 0;
            }
         }
      }

      // Replace && with ' and ', || with ' or ' for mathjs compatibility
      const mathExpr = conditionVal.replace(/&&/g, ' and ').replace(/\|\|/g, ' or ');
      
      if (edge.source === '9Q6AeMPYdWR2dJI39SceS') { console.log('[DEBUG-EVAL] CHECK_TRIALS mathExpr=', mathExpr, 'scope=', scope); }
      if (edge.source === '9Q6AeMPYdWR2dJI39SceS') { console.log('[DEBUG-EVAL] CHECK_TRIALS mathExpr=', mathExpr, 'scope=', scope); }
      const result = evaluate(mathExpr, scope);
      if (edge.source === '9Q6AeMPYdWR2dJI39SceS') { console.log('[DEBUG-EVAL] CHECK_TRIALS result=', result); }
      if (edge.source === '9Q6AeMPYdWR2dJI39SceS') { console.log('[DEBUG-EVAL] CHECK_TRIALS result=', result); }
      return Boolean(result);
    } catch (err) {
      console.warn(`Condition Parser: Invalid expression or evaluation failed: "${conditionVal}", error: ${err}`);
      return false;
    }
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