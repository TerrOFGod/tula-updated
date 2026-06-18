import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FieldRendererProps } from "../../field-render-props";

export const TextField = ({
  field,
  value,
  onChange,
  disabled,
}: FieldRendererProps) => {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {field.label}
      </Label>

      <Input
        value={(value as string | number | undefined) ?? ""}
        disabled={disabled}
        onChange={(e) => onChange(field.key, e.target.value)}
        className="h-10 rounded-lg border-gray-200 focus-visible:ring-2"
      />
    </div>
  );
};