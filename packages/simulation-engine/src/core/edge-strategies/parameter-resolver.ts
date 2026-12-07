import { parse, EvalFunction, MathNode } from 'mathjs';
import { Parameter } from '@tula/shared-types';

const MAX_FORMULA_CACHE_SIZE = 2000;
const compiledFormulaCache = new Map<string, { compiled: EvalFunction; refs: Set<string> }>();

function getCompiledFormula(formula: string): { compiled: EvalFunction; refs: Set<string> } {
  let entry = compiledFormulaCache.get(formula);
  if (!entry) {
    const ast = parse(formula);
    const refs = new Set<string>();
    ast.traverse((node: MathNode) => {
      const sym = node as unknown as { isSymbolNode?: boolean; name?: string };
      if (sym.isSymbolNode && typeof sym.name === 'string') {
        refs.add(sym.name);
      }
    });
    entry = { compiled: ast.compile(), refs };
    if (compiledFormulaCache.size >= MAX_FORMULA_CACHE_SIZE) {
      const oldestKey = compiledFormulaCache.keys().next().value;
      if (oldestKey !== undefined) {
        compiledFormulaCache.delete(oldestKey);
      }
    }
    compiledFormulaCache.set(formula, entry);
  }
  return entry;
}

export function buildParameterIndex(parameters: Parameter[]): Map<string, Parameter> {
  const paramIndex = new Map<string, Parameter>();
  for (let i = 0; i < parameters.length; i++) {
    const p = parameters[i];
    if (!paramIndex.has(p.id)) paramIndex.set(p.id, p);
    if (!paramIndex.has(p.name)) paramIndex.set(p.name, p);
  }
  return paramIndex;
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
  try {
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
        const entry = getCompiledFormula(param.formula);
        const scope: Record<string, number> = {};
        for (let i = 0; i < parameters.length; i++) {
          const p = parameters[i];
          if (p.id !== param.id && entry.refs.has(p.name)) {
            const res = resolveInternal(p.id, parameters, paramIndex, getPoolValue, visited, memo);
            if (res.hitCycle) anyCycle = true;
            if (res.value !== undefined) {
              scope[p.name] = res.value;
            }
          }
        }
        const val = entry.compiled.evaluate(scope);
        if (!anyCycle) {
          memo.set(param.id, val);
        }
        return { value: val, hitCycle: anyCycle };
      } catch (err) {
        console.warn(`Error evaluating parameter formula ${param.name}: ${err}`);
        if (!anyCycle) {
          memo.set(param.id, 0);
        }
        return { value: 0, hitCycle: anyCycle };
      }
    }

    memo.set(param.id, 0);
    return { value: 0, hitCycle: false };
  } finally {
    visited.delete(param.id);
  }
}

export function resolveParameterValue(
  parameterNameOrId: string,
  parameters: Parameter[],
  getPoolValue: (poolId: string) => number,
  visited: Set<string> = new Set(),
  paramIndex?: Map<string, Parameter>,
  memo?: Map<string, number | undefined>
): number | undefined {
  if (parameters.length === 0) return undefined;

  const index = paramIndex ?? buildParameterIndex(parameters);
  const resolvedMemo = memo ?? new Map<string, number | undefined>();
  return resolveInternal(parameterNameOrId, parameters, index, getPoolValue, visited, resolvedMemo).value;
}
