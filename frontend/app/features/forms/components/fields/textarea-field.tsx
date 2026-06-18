import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldRendererProps } from "../../field-render-props";

export const TextareaField = ({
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

      <Textarea
        value={(value as string | undefined) ?? ""}
        disabled={disabled}
        rows={5}
        className="min-h-[120px] resize-y rounded-xl"
        onChange={(e) => onChange(field.key, e.target.value)}
      />
    </div>
  );
};