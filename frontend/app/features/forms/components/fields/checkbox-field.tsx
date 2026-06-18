import { Label } from "@/components/ui/label";
import { FieldRendererProps } from "../../field-render-props";

export const CheckboxField = ({ field, value, onChange, disabled } : FieldRendererProps) => (
    <div className="flex items-center space-x-2">
      <input
        type="checkbox"
        checked={!!value}
        disabled={disabled}
        onChange={(e) => onChange(field.key, e.target.checked)}
      />
      <Label>{field.label}</Label>
    </div>
  )