import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FieldRendererProps } from "../../field-render-props";

export const NumberField = ({ field, value, onChange, disabled } : FieldRendererProps) => {
  return (
    <div className="space-y-2">
      <Label>{field.label}</Label>
      <Input
        type="number"
        value={(value as string | number | undefined) ?? 0}
        disabled={disabled}
        min={field.type === "number" ? field.props?.min : undefined}
        max={field.type === "number" ? field.props?.max : undefined}
        step={field.type === "number" ? field.props?.step : undefined}
        onChange={(e) => onChange(field.key, parseFloat(e.target.value) || 0)}
      />
    </div>
  );
};