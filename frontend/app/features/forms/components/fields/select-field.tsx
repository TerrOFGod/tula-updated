import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FieldRendererProps } from "../../field-render-props";
import { useSelectFieldOptions } from "../../hooks/use-select-field-options";
import { SelectField as SchemaSelectField } from "@/lib/schema-form/types";

export const SelectField = ({
  field,
  value,
  onChange,
  disabled,
  context,
  data,
  customOptions,
}: FieldRendererProps & { customOptions?: { value: string; label: string }[] }) => {
  const { options } = useSelectFieldOptions(field, data ?? {}, context as Parameters<typeof useSelectFieldOptions>[2]);
  const finalOptions = customOptions ?? options;
  const selectField = field as SchemaSelectField;

  return (
    <div className="space-y-2">
      <Label>{field.label}</Label>
      <Select
        value={field.key === "targetEntityId" ? ((value as string) || "__self__") : ((value as string) ?? "")}
        onValueChange={(v) => onChange(field.key, v)}
        disabled={disabled}
      >
        <SelectTrigger className="w-full px-1 py-1">
          <SelectValue placeholder={selectField.props?.placeholder} />
        </SelectTrigger>
        <SelectContent position="item-aligned" align="start" className="w-[var(--radix-select-trigger-width)]">
          {finalOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};