// app/features/forms/components/fields/event-condition-group.tsx
import { useCallback } from 'react';
import { FieldRendererProps } from '../../field-render-props';
import { CheckboxField } from './checkbox-field';
import { SelectField } from './select-field';
import { NumberField } from './number-field';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { LeafField } from '@/features/schema-form/types';

export const EventConditionGroup = ({ field, value, onChange, disabled, data, context }: FieldRendererProps) => {
  const eventData = data;
  const hasRequirements = eventData?.hasRequirements ?? false;

  const patch = useCallback((key: string, val: unknown) => {
    onChange(key, val);
  }, [onChange]);

  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Condition (Requirement)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <CheckboxField
          field={{ key: 'hasRequirements', label: 'Use Condition', type: 'checkbox' } as LeafField}
          value={hasRequirements}
          onChange={patch}
          disabled={disabled}
        />

        {hasRequirements && (
          <div className="grid grid-cols-2 gap-4">
            {/* SCOPE для состояния условия */}
            <SelectField
              field={{ key: 'requiresStateScope', label: 'State Scope', type: 'select', props: { placeholder: "Self / Target" } } as LeafField}
              value={eventData?.requiresStateScope ?? 'self'}
              onChange={patch}
              disabled={disabled}
              context={context}
              data={eventData}
              customOptions={[
                { value: 'self', label: 'Self Entity' },
                { value: 'target', label: 'Target Entity' },
              ]}
            />
            {/* Состояние условия – зависит от scope и targetEntityId */}
            <SelectField
              field={{ key: 'requiresStateId', label: 'Condition State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
              value={eventData?.requiresStateId ?? ''}
              onChange={patch}
              disabled={disabled || !(eventData?.targetEntityId && eventData?.requiresStateScope === 'target') && eventData?.requiresStateScope !== 'self'}
              context={context}
              data={eventData}
            />
            <SelectField
              field={{ key: 'requiresOperator', label: 'Operator', type: 'select' } as LeafField}
              value={eventData?.requiresOperator ?? '>='}
              onChange={patch}
              disabled={disabled}
              context={context}
              data={eventData}
              customOptions={[
                { value: '>', label: '>' }, { value: '<', label: '<' },
                { value: '>=', label: '>=' }, { value: '<=', label: '<=' },
                { value: '==', label: '==' }, { value: '!=', label: '!=' },
              ]}
            />
            <SelectField
              field={{ key: 'requiresValueMode', label: 'Value Source', type: 'select' } as LeafField}
              value={eventData?.requiresValueMode ?? 'literal'}
              onChange={patch}
              disabled={disabled}
              context={context}
              data={eventData}
              customOptions={[
                { value: 'literal', label: 'Standard Value' },
                { value: 'state', label: 'Entity State' },
              ]}
            />

            {eventData?.requiresValueMode === 'literal' && (
              <NumberField
                field={{ key: 'requiresLiteralValue', label: 'Value', type: 'number' } as LeafField}
                value={eventData.requiresLiteralValue ?? 0}
                onChange={patch}
                disabled={disabled}
              />
            )}

            {eventData?.requiresValueMode === 'state' && (
              <>
                <SelectField
                  field={{ key: 'requiresValueStateScope', label: 'Value State Scope', type: 'select', props: { placeholder: "Select scope" } } as LeafField}
                  value={eventData.requiresValueStateScope ?? 'self'}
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
                  field={{ key: 'requiresValueStateId', label: 'Value State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
                  value={eventData.requiresValueStateId ?? ''}
                  onChange={patch}
                  disabled={disabled}
                  context={context}
                  data={eventData}
                />
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};