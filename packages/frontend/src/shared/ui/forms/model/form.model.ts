// features/forms/model/form.model.ts
import { AnyField, LeafField } from "@/features/schema-form/types";

/**
 * Проверяет, должно ли поле отображаться при текущих data.
 */
export function isFieldVisible(field: AnyField, data: Record<string, unknown>): boolean {
  if ("conditional" in field && field.conditional) {
    return field.conditional(data);
  }
  return true;
}

/**
 * Вычисляет, заблокировано ли поле (disabled).
 */
export function isFieldDisabled(field: LeafField, data: Record<string, unknown>): boolean {
  if (!("disabled" in field)) return false;
  if (typeof field.disabled === "function") {
    return field.disabled(data);
  }
  return field.disabled ?? false;
}

/**
 * Безопасно извлекает значение по вложенному ключу (например "range.0").
 */
export function getFieldValue(data: Record<string, unknown>, key: string): unknown {
  if (!key.includes(".")) return data[key];
  return key.split(".").reduce((obj: unknown, part) => {
    if (obj === undefined || obj === null) return undefined;
    const index = Number(part);
    if (Array.isArray(obj)) {
      return isNaN(index) ? undefined : obj[index];
    }
    if (typeof obj === "object") {
      return (obj as Record<string, unknown>)[part];
    }
    return undefined;
  }, data);
}

/**
 * Создаёт объект для обновления вложенного поля.
 */
export function createFieldUpdate(key: string, value: unknown): Record<string, unknown> {
  if (!key.includes(".")) return { [key]: value };
  const parts = key.split(".");
  const result: Record<string, unknown> = {};
  let current = result;
  parts.forEach((part, index) => {
    const isLast = index === parts.length - 1;
    if (isLast) {
      current[part] = value;
    } else {
      current[part] = {};
      current = current[part] as Record<string, unknown>;
    }
  });
  return result;
}