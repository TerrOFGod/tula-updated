import { TextField } from "../components/fields/text-field";
import { NumberField } from "../components/fields/number-field";
import { SelectField } from "../components/fields/select-field";
import { TextareaField } from "../components/fields/textarea-field";
import { CustomField } from "../components/fields/custom-field";
import { ArrayEditor } from "../components/blocks/array-editor";
import { ConverterProbEffectsEditor } from "../components/blocks/converter-prob-effects-editor";
import { ConverterRatioField } from "../components/blocks/converter-ratio-field";
import { EnumEditor } from "../components/blocks/enum-editor";
import { ProbabilisticEffectsEditor } from "../components/blocks/probabilistic-effects-editor";
import { FieldRendererProps } from "../field-render-props";
import { CheckboxField } from "../components/fields/checkbox-field";
import { EventConditionGroup } from "../components/fields/event-condition-group";
import { EventEffectGroup } from "../components/fields/event-effect-group";
import { GenerateEventGraphField } from "../components/fields/generate-event-graph-field";


export const fieldRenderers: Record<string, React.FC<FieldRendererProps>> = {
  text: TextField,
  number: NumberField,
  select: SelectField,
  textarea: TextareaField,
  checkbox: CheckboxField,
  "converter-ratio": ConverterRatioField,
  'event-condition-group': EventConditionGroup,
  'event-effect-group': EventEffectGroup,
  "generate-event-graph": GenerateEventGraphField,
  "enum-editor": ({ field, value, onChange }) => (
    <EnumEditor
      label={field.label}
      values={Array.isArray(value) ? value : []}
      onChange={(vals) => onChange(field.key, vals)}
    />
  ),
  "array-editor": ({ field, value, onChange }) => (
    <ArrayEditor
      label={field.label}
      items={Array.isArray(value) ? value : []}
      onChange={(items) => onChange(field.key, items)}
    />
  ),
  "probabilistic-effects": ({ field, value, onChange, disabled, context }) => (
    <ProbabilisticEffectsEditor
      label={field.label}
      effects={Array.isArray(value) ? value : []}
      onChange={(effects) => onChange(field.key, effects)}
      disabled={disabled}
      context={context}
    />
  ),
  "converter-prob-effects": ({ field, value, onChange }) => (
    <ConverterProbEffectsEditor
      effects={Array.isArray(value) ? value : []}
      onChange={(effects) => onChange(field.key, effects)}
    />
  ),
  custom: CustomField,
};