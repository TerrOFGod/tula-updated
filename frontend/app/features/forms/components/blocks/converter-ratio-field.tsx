// app/components/node-details/shared/converter-ratio-input.tsx
import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldRendererProps } from "../../field-render-props";

export const ConverterRatioField = ({ field, value, onChange, disabled } : FieldRendererProps) => {
  console.log("Rendering ConverterRatioField with value:", value);
  const defaultVal = (field.defaultValue as { conversionIn?: number; conversionOut?: number } | undefined) || {};
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{field.label}</Label>
      <div className="flex gap-2 items-center" aria-disabled={disabled}>
        <Input
          type="number"
          className="h-8 w-20 border rounded px-2 text-sm"
          value={defaultVal.conversionIn ?? 1}
          onChange={(e) => onChange("conversionIn", parseInt(e.target.value) || 0)}
        />
        <span>:</span>
        <Input
          type="number"
          className="h-8 w-20 border rounded px-2 text-sm"
          value={defaultVal.conversionOut ?? 1}
          onChange={(e) => onChange("conversionOut", parseInt(e.target.value) || 0)}
        />
      </div>
    </div>
  );
};