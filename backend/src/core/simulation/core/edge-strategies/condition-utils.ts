import { SimEdge } from "../../core/types";

/**
 * Checks whether the condition on the edge is satisfied for the given value.
 * @param edge edge containing conditionOperator and conditionValue.
 * @param value current value (number or string for enum).
 * @param poolType type of source pool ('int', 'enum', 'list').
 */
export function evaluateEdgeCondition(
  edge: SimEdge,
  value: number | string,
  poolType: string
): boolean {
  if ((edge.data?.edgeSubtype as string | undefined) !== 'conditional') return true; // not conditional - pass through

  const operator = (edge.data?.conditionOperator as string | undefined) ?? '==';
  const conditionVal = (edge.data?.conditionValue as string | undefined) ?? '';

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
    // For enum condition - exact match with the value from conditionValue
    return String(value) === conditionVal;
  }
  // list is not supported
  return false;
}