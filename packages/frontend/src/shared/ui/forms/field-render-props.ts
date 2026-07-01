import { LeafField } from "@/features/schema-form/types";

export type FieldRendererProps = {
  field: LeafField;
  value: unknown;
  onChange: (key: string, value: unknown) => void;
  disabled?: boolean;
  context?: unknown;
  data?: Record<string, unknown>;
};