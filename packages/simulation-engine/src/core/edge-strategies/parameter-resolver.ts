import { evaluate } from 'mathjs';
import { Parameter } from '@tula/shared-types';

export function resolveParameterValue(
  parameterNameOrId: string,
  parameters: Parameter[],
  getPoolValue: (poolId: string) => number,
  visited: Set<string> = new Set()
): number | undefined {
  const param = parameters.find(p => p.id === parameterNameOrId || p.name === parameterNameOrId);
  if (!param) return undefined;

  // Prevent circular resolution
  if (visited.has(param.id)) return undefined;
  visited.add(param.id);

  if (param.type === 'static') {
    return param.value;
  }
  
  if (param.type === 'bound') {
    return getPoolValue(param.targetPoolId);
  }

  if (param.type === 'formula' && param.formula) {
    try {
      // Create a scope containing all other parameters resolved recursively
      const scope: Record<string, number> = {};
      for (const p of parameters) {
        if (p.id !== param.id) {
           const val = resolveParameterValue(p.id, parameters, getPoolValue, new Set(visited));
           if (val !== undefined) {
             scope[p.name] = val;
           }
        }
      }
      return evaluate(param.formula, scope);
    } catch (err) {
      console.warn(`Error evaluating parameter formula ${param.name}: ${err}`);
      return 0; // fallback
    }
  }

  return 0;
}
