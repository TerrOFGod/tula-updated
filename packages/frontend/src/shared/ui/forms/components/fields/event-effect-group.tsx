// app/features/forms/components/fields/event-effect-group.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { SelectField } from "./select-field";
import { LeafField } from '@/features/schema-form/types';
import { NumberField } from "./number-field";
import { FieldRendererProps } from "../../field-render-props";

export const EventEffectGroup = ({ field, value, onChange, disabled, data, context }: FieldRendererProps) => {
  const eventData = data;
  const patch = (key: string, val: unknown) => onChange(key, val);

  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Effect</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {/* SCOPE для состояния эффекта */}
          <SelectField
            field={{ key: 'effectTargetStateScope', label: 'State Scope', type: 'select', props: { placeholder: "Self / Target" } } as LeafField}
            value={eventData?.effectTargetStateScope ?? 'self'}
            onChange={patch}
            disabled={disabled}
            context={context}
            data={eventData}
            customOptions={[
              { value: 'self', label: 'Self Entity' },
              { value: 'target', label: 'Target Entity' },
            ]}
          />
          <SelectField
            field={{ key: 'effectTargetStateId', label: 'Affected State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
            value={eventData?.effectTargetStateId ?? ''}
            onChange={patch}
            disabled={disabled || !(eventData?.targetEntityId && eventData?.effectTargetStateScope === 'target') && eventData?.effectTargetStateScope !== 'self'}
            context={context}
            data={eventData}
          />
          <SelectField
            field={{ key: 'effectOperator', label: 'Operator', type: 'select' } as LeafField}
            value={eventData?.effectOperator ?? '+'}
            onChange={patch}
            disabled={disabled}
            context={context}
            data={eventData}
            customOptions={[
              { value: '+', label: '+' },
              { value: '-', label: '-' },
            ]}
          />
          <SelectField
            field={{ key: 'effectValueMode', label: 'Value Source', type: 'select' } as LeafField}
            value={eventData?.effectValueMode ?? 'literal'}
            onChange={patch}
            disabled={disabled}
            context={context}
            data={eventData}
            customOptions={[
              { value: 'literal', label: 'Standard Value' },
              { value: 'state', label: 'Entity State' },
            ]}
          />
          {eventData?.effectValueMode === 'literal' && (
            <NumberField
              field={{ key: 'effectLiteralValue', label: 'Value', type: 'number' } as LeafField}
              value={eventData?.effectLiteralValue ?? 0}
              onChange={patch}
              disabled={disabled}
            />
          )}
          {eventData?.effectValueMode === 'state' && (
            <>
              <SelectField
                field={{ key: 'effectValueStateScope', label: 'Value State Scope', type: 'select', props: { placeholder: "Select scope" } } as LeafField}
                value={eventData.effectValueStateScope ?? 'self'}
                onChange={patch}
                disabled={disabled}
                context={context}
                data={eventData}
                customOptions={[
                  { value: 'self', label: 'Self Entity' },
                  { value: 'target', label: 'Target Entity' },
                ]}
              />
              <SelectField
                field={{ key: 'effectValueStateId', label: 'Value State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
                value={eventData.effectValueStateId ?? ''}
                onChange={patch}
                disabled={disabled}
                context={context}
                data={eventData}
              />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};