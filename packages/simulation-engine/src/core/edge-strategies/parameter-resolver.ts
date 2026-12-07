import { compile, EvalFunction } from 'mathjs';
import { Parameter } from '@tula/shared-types';

const compiledFormulaCache = new Map<string, EvalFunction>();

function getCompiledFormula(formula: string): EvalFunction {
  let compiled = compiledFormulaCache.get(formula);
  if (!compiled) {
    compiled = compile(formula);
    compiledFormulaCache.set(formula, compiled);
  }
  return compiled;
}

function resolveInternal(
  parameterNameOrId: string,
  parameters: Parameter[],
  paramIndex: Map<string, Parameter>,
  getPoolValue: (poolId: string) => number,
  visited: Set<string>,
  memo: Map<string, number | undefined>
): { value: number | undefined; hitCycle: boolean } {
  const param = paramIndex.get(parameterNameOrId);
  if (!param) return { value: undefined, hitCycle: false };

  // Prevent circular resolution
  if (visited.has(param.id)) return { value: undefined, hitCycle: true };

  if (memo.has(param.id)) {
    return { value: memo.get(param.id), hitCycle: false };
  }

  visited.add(param.id);

  if (param.type === 'static') {
    memo.set(param.id, param.value);
    return { value: param.value, hitCycle: false };
  }

  if (param.type === 'bound') {
    const val = getPoolValue(param.targetPoolId);
    memo.set(param.id, val);
    return { value: val, hitCycle: false };
  }

  if (param.type === 'formula' && param.formula) {
    let anyCycle = false;
    try {
      // Create a scope containing all other parameters resolved recursively
      const scope: Record<string, number> = {};
      for (let i = 0; i < parameters.length; i++) {
        const p = parameters[i];
        if (p.id !== param.id) {
          const res = resolveInternal(p.id, parameters, paramIndex, getPoolValue, new Set(visited), memo);
          if (res.hitCycle) anyCycle = true;
          if (res.value !== undefined) {
            scope[p.name] = res.value;
          }
        }
      }
      const val = getCompiledFormula(param.formula).evaluate(scope);
      if (!anyCycle) {
        memo.set(param.id, val);
      }
      return { value: val, hitCycle: anyCycle };
    } catch (err) {
      console.warn(`Error evaluating parameter formula ${param.name}: ${err}`);
      if (!anyCycle) {
        memo.set(param.id, 0);
      }
      return { value: 0, hitCycle: anyCycle }; // fallback
    }
  }

  memo.set(param.id, 0);
  return { value: 0, hitCycle: false };
}

export function resolveParameterValue(
  parameterNameOrId: string,
  parameters: Parameter[],
  getPoolValue: (poolId: string) => number,
  visited: Set<string> = new Set()
): number | undefined {
  if (parameters.length === 0) return undefined;

  const paramIndex = new Map<string, Parameter>();
  for (let i = 0; i < parameters.length; i++) {
    const p = parameters[i];
    if (!paramIndex.has(p.id)) paramIndex.set(p.id, p);
    if (!paramIndex.has(p.name)) paramIndex.set(p.name, p);
  }

  const memo = new Map<string, number | undefined>();
  return resolveInternal(parameterNameOrId, parameters, paramIndex, getPoolValue, visited, memo).value;
}
