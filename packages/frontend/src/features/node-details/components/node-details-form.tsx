import { NodeFormSchema } from '@/features/schema-form/types';
import { DynamicForm } from "@/shared/ui/forms/dynamic-form";

export const NodeDetailsForm = ({
  schema,
  data,
  onChange,
  context,
}: {
  schema: NodeFormSchema;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}) => (
  <DynamicForm schema={schema} data={data} onChange={onChange} context={context} />
);