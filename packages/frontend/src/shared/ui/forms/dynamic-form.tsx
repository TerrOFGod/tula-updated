import React from "react";
import type { AnyField } from "@/features/schema-form/types";

import { TabsFieldRenderer } from "./components/renderers/tabs-field-renderer";
import { ArraySubFormRenderer } from "./components/renderers/array-sub-form-renderer";
import { fieldRenderers } from "./registry/field-registry";
import { useFormField } from "./hooks/use-form-field";
import { FormSection } from "./components/form-section";
import { cn } from '@/shared/utils';

interface DynamicFormProps {
  schema: { fields: AnyField[] };
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}

interface FormFieldItemProps {
  field: AnyField;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}

const FormFieldItem: React.FC<FormFieldItemProps> = ({
  field,
  data,
  onChange,
  context,
}) => {
  const {
    visible,
    leafProps,
    onChange: fieldOnChange,
  } = useFormField(field, data, onChange, context);

  if (!visible) return null;

  const layout = (field as { layout?: { colSpan?: number; className?: string; inline?: boolean } }).layout || {};
  const colSpan = layout.colSpan || 1;
  const isInline = layout.inline === true;

  if (field.type === "tabs") {
    return (
      <div
        className="xl:col-span-2"
        key={`tabs-${field.tabs[0]?.value}`}
      >
        <TabsFieldRenderer
          key={`tabs-${field.tabs[0].value}`}
          field={field}
          data={data}
          onChange={onChange}
          context={context}
        />
      </div>
    );
  }

  if (field.type === "array-subform") {
    return (
      <div className="xl:col-span-2" key={field.key}>
        <ArraySubFormRenderer
          key={field.key}
          field={field}
          data={data}
          onChange={onChange}
          context={context}
        />
      </div>
    );
  }

  const Renderer = fieldRenderers[field.type];

  if (!Renderer) return null;

  // Для inline не оборачиваем в FormSection и не вкладываем в grid-ячейку
  if (isInline) {
    return (
      <div key={(field as { key?: string }).key} className={cn("contents", layout.className)}>
        <Renderer
          key={field.key}
          field={field}
          value={leafProps!.value}
          disabled={leafProps!.disabled}
          onChange={fieldOnChange!}
          context={context}
          data={data} /> {/* без FormSection */}
      </div>
    );
  }

  if (field.type === "event-condition-group" || field.type === "event-effect-group") {
    return (
      <div
        key={(field as { key?: string }).key}
        className={cn(
          colSpan === 2 && "2xl:col-span-2",
          colSpan === 3 && "2xl:col-span-3",
          layout.className
        )}
      >
        <Renderer
          key={field.key}
          field={field}
          value={leafProps!.value}
          disabled={leafProps!.disabled}
          onChange={fieldOnChange!}
          context={context}
          data={data} /> 
      </div>
    );
  }

  return (
    <div
      key={(field as { key?: string }).key}
      className={cn(
        colSpan === 2 && "2xl:col-span-2",
        colSpan === 3 && "2xl:col-span-3",
        layout.className
      )}
    >
      <FormSection>
        <Renderer
          key={field.key}
          field={field}
          value={leafProps!.value}
          disabled={leafProps!.disabled}
          onChange={fieldOnChange!}
          context={context}
          data={data}
        />
      </FormSection>
    </div>
  );
};

export const DynamicForm: React.FC<DynamicFormProps> = ({
  schema,
  data,
  onChange,
  context,
}) => {
  // Группируем поля по group (если group === undefined, считаем своей группой)
  const groups: Record<string, AnyField[]> = {};
  for (const field of schema.fields) {
    const groupName = (field as { group?: string }).group || "__default__";
    if (!groups[groupName]) groups[groupName] = [];
    groups[groupName].push(field);
  }

  return (
    <div className="space-y-6">
      {Object.entries(groups).map(([groupName, fields]) => (
        <div
          key={groupName}
          className={
            groupName === "__default__"
              ? ""
              : "rounded-xl border bg-white p-4 space-y-4"
          }
        >
          {groupName !== '__default__' && <h3 className="text-sm font-semibold">{groupName}</h3>}
          <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
            {fields.map((field) => (
              <FormFieldItem
                key={(field as { key?: string }).key || field.type}
                field={field}
                data={data}
                onChange={onChange}
                context={context}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};