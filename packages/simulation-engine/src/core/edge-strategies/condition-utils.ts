import { SimEdge, NodeState } from "../../core/types";
import { NodeBehaviorEngineContext } from "../../tree/strategies/node-behavior.interface";
import { resolveParameterValue, buildParameterIndex } from "./parameter-resolver";
import { Parameter } from "@tula/shared-types";

const RESERVED_WORDS = new Set(['and', 'or', 'true', 'false', 'mod', 'not', 'in']);
const MAX_EXPR_CACHE_SIZE = 2000;
const compiledExpressionsCache = new Map<string, { compiled: any; words: string[]; wordSet: Set<string>; mathExpr: string }>();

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
  let getPoolValFn: ((poolId: string) => number) | undefined;
  const getGetPoolVal = () => {
    if (!getPoolValFn) {
      getPoolValFn = (poolId: string) => {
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
    }
    return getPoolValFn;
  };

  const paramIndex = parameters.length > 0 ? buildParameterIndex(parameters) : undefined;
  const paramMemo = parameters.length > 0 ? new Map<string, number | undefined>() : undefined;
  const visitedParams = parameters.length > 0 ? new Set<string>() : undefined;

  // Check if the condition value matches a parameter entirely (for simple operators)
  const paramVal = parameters.length > 0
    ? resolveParameterValue(conditionVal, parameters, getGetPoolVal(), visitedParams, paramIndex, paramMemo)
    : undefined;

  // If complex expression (has && or variables), parse it
  if (conditionVal.includes('&&') || /[a-zA-Z_]/.test(conditionVal) && paramVal === undefined) {
    try {
      let cached = compiledExpressionsCache.get(conditionVal);
      if (!cached) {
        const words = conditionVal.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
        const wordSet = new Set<string>();
        const filteredWords: string[] = [];
        for (let i = 0; i < words.length; i++) {
          const w = words[i];
          if (!RESERVED_WORDS.has(w) && !wordSet.has(w)) {
            wordSet.add(w);
            filteredWords.push(w);
          }
        }

        let jsExpr = conditionVal
          .replace(/\band\b/gi, '&&')
          .replace(/\bor\b/gi, '||')
          .replace(/\bmod\b/gi, '%')
          .replace(/\bnot\b/gi, '!');

        for (const w of filteredWords) {
          const regex = new RegExp(`\\b${w}\\b`, 'g');
          jsExpr = jsExpr.replace(regex, `scope["${w}"]`);
        }

        const compiledFn = new Function('scope', `return !!(${jsExpr});`);

        cached = {
          compiled: compiledFn,
          words: filteredWords,
          wordSet,
          mathExpr: jsExpr
        };
        if (compiledExpressionsCache.size >= MAX_EXPR_CACHE_SIZE) {
          const oldestKey = compiledExpressionsCache.keys().next().value;
          if (oldestKey !== undefined) {
            compiledExpressionsCache.delete(oldestKey);
          }
        }
        compiledExpressionsCache.set(conditionVal, cached);
      }

      const scope: Record<string, number> = {};

      // Populate scope only for parameters referenced in the expression
      if (parameters.length > 0) {
        const getPoolVal = getGetPoolVal();
        for (let i = 0; i < parameters.length; i++) {
          const p = parameters[i];
          if (cached.wordSet.has(p.name)) {
            const pVal = resolveParameterValue(p.id, parameters, getPoolVal, visitedParams, paramIndex, paramMemo);
            if (pVal !== undefined) scope[p.name] = pVal;
          }
        }
      }

      for (const word of cached.words) {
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
            scope[word] = typeof value === 'number' ? value : parseFloat(String(value)) || 0;
          }
        }
      }

      const result = cached.compiled(scope);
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