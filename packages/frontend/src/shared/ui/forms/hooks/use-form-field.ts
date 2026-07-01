// features/forms/hooks/useFormField.ts
import { useMemo } from "react";
import { AnyField, LeafField } from "@/features/schema-form/types";
import { getFieldValue, isFieldVisible, isFieldDisabled } from "../model/form.model";

export function useFormField(
  field: AnyField,
  data: Record<string, unknown>,
  onChange: (key: string, value: unknown) => void,
  context?: unknown
) {
  const visible = useMemo(() => isFieldVisible(field, data), [field, data]);
  
  // Для LeafField дополнительно вычисляем значение и disabled
  const leafProps = useMemo(() => {
    if (!("key" in field)) return null; // tabs или array-subform не имеют key
    const leaf = field as LeafField;
    return {
      value: getFieldValue(data, leaf.key),
      disabled: isFieldDisabled(leaf, data),
    };
  }, [field, data]);

  const handleChange = useMemo(() => {
    if (!("key" in field)) return undefined;
    return (subKey: string, value: unknown) => {
      onChange(subKey ?? (field as LeafField).key, value);
    };
  }, [field, onChange]);

  return {
    visible,
    leafProps,
    onChange: handleChange,
  };
}