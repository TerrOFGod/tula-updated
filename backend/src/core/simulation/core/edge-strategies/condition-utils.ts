import { SimEdge } from "../../core/types";

/**
 * Проверяет, выполняется ли условие на ребре для переданного значения.
 * @param edge ребро с данными conditionOperator, conditionValue.
 * @param value текущее значение (число или строка для enum).
 * @param poolType тип пула-источника ('int', 'enum', 'list').
 */
export function evaluateEdgeCondition(
  edge: SimEdge,
  value: number | string,
  poolType: string
): boolean {
  if ((edge.data?.edgeSubtype as string | undefined) !== 'conditional') return true; // не условное – пропускаем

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
    // Для enum условие – точное совпадение со значением из conditionValue
    return String(value) === conditionVal;
  }
  // list не поддерживается
  return false;
}