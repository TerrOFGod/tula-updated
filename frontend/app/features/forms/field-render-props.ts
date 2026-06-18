import { LeafField } from "@schema/types";

export type FieldRendererProps = {
  field: LeafField;
  value: unknown;
  onChange: (key: string, value: unknown) => void;
  disabled?: boolean;
  context?: unknown;
  data?: Record<string, unknown>;
};