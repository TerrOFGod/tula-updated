import { LeafField } from "../../types";

export const nameField = (label: string): LeafField => ({
  key: "name",
  label: label,
  type: "text",
  defaultValue: "",
});

export const checkboxField = (key: string, label: string): LeafField => ({
  key: key,
  label: label,
  type: "checkbox",
  defaultValue: false,
});

export const numberField = (
  key: string,
  label: string,
  conditional?: (data: Record<string, unknown>) => boolean,
  defaultValue?: number,
  step?: number,
): LeafField => ({
  key: key,
  label: label,
  type: "number",
  conditional: conditional,
  defaultValue: defaultValue ?? 0,
  props: { step: step ?? 1 },
});

// // Сигнатуры перегрузки (только объявления типов)
// export function selectField(key: string, label: string): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean, defaultValue: string): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean, defaultValue: string, options: { value: string; label: string }[]): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean, defaultValue: string, options: { value: string; label: string }[], placeholder: string): LeafField;

// Реализация (одна, должна покрывать все сигнатуры)
export function selectField(
  key: string,
  label: string,
  config?: {
    conditional?: (data: Record<string, unknown>) => boolean;
    defaultValue?: string;
    options?: { value: string; label: string }[];
    placeholder?: string;
  },
): LeafField {
  const { conditional, defaultValue, options, placeholder } = config || {};
  return {
    key: key,
    label: label,
    type: "select",
    conditional: conditional,
    defaultValue: defaultValue ?? "__self__",
    props: {
      options: options ?? [],
      placeholder: placeholder ?? "Self",
    },
  };
}