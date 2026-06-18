// lib/schema-form/types.ts

export interface ValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  custom?: (value: unknown) => string | null;
}

// Общие свойства всех полей
interface BaseFieldCommon {
  key: string;
  label: string;
  defaultValue?: unknown;
  disabled?: boolean | ((data: Record<string, unknown>) => boolean);
  conditional?: (data: Record<string, unknown>) => boolean; // условие видимости
  validation?: ValidationRule[];
  group?: string;
  layout?: {
    colSpan?: 1 | 2 | 3;    // сколько колонок занимает поле (по умолчанию 1)
    className?: string;     // дополнительные CSS-классы
    inline?: boolean;       // если true, рендерится без обертки FormSection, можно группировать
  };
}

// Простые поля
interface CheckboxField extends BaseFieldCommon {
  type: "checkbox";
}

interface TextField extends BaseFieldCommon {
  type: "text";
}

interface NumberField extends BaseFieldCommon {
  type: "number";
  props?: { min?: number; max?: number; step?: number };
}

interface TextareaField extends BaseFieldCommon {
  type: "textarea";
}

export interface SelectField extends BaseFieldCommon {
  type: "select";
  props: {
    options: { value: string; label: string }[];
    placeholder?: string;
  };
}

interface EnumEditorField extends BaseFieldCommon {
  type: "enum-editor";
}

interface ArrayEditorField extends BaseFieldCommon {
  type: "array-editor";
}

interface ProbabilisticEffectsField extends BaseFieldCommon {
  type: "probabilistic-effects";
}

interface ConverterProbEffectsField extends BaseFieldCommon {
  type: "converter-prob-effects";
}
interface EventConditionField extends BaseFieldCommon {
  type: "event-condition";
}

interface EventEffectField extends BaseFieldCommon {
  type: "event-effect";
}

interface ConverterRatioField extends BaseFieldCommon {
  type: "converter-ratio";
}

interface EventConditionGroupField extends BaseFieldCommon {
  type: "event-condition-group";
}

interface EventEffectGroupField extends BaseFieldCommon {
  type: "event-effect-group";
}

interface CustomField extends BaseFieldCommon {
  type: "custom";
  render: (
    value: unknown,
    onChange: (key: string, value: unknown) => void,
    context?: unknown,
    currentData?: Record<string, unknown>
  ) => React.ReactNode;
}

interface GenerateEventGraphField extends BaseFieldCommon {
  type: "generate-event-graph";
}

// Вкладки
export interface TabsFieldSchema {
  type: "tabs";
  layout?: {
    colSpan?: 1 | 2 | 3;    // сколько колонок занимает поле (по умолчанию 1)
    className?: string;     // дополнительные CSS-классы
    inline?: boolean;       // если true, рендерится без обертки FormSection, можно группировать
  };
  tabs: {
    value: string;
    label: string;
    fields: AnyField[];
  }[];
}

// Массив под-объектов (states/events)
export interface ArraySubFormSchema {
  type: "array-subform";
  key: string;
  label: string;
  addLabel?: string;
  itemLabel?: (item: Record<string, unknown>) => string; // отображаемое имя элемента
  itemSchema: { fields: LeafField[] };
  conditional?: (data: Record<string, unknown>) => boolean;
  onAdd?: (newItem: Record<string, unknown>, context?: unknown) => void;
  onRemove?: (removedItem: Record<string, unknown>, index: number, context?: unknown) => void;
  layout?: {
    colSpan?: 1 | 2 | 3;    // сколько колонок занимает поле (по умолчанию 1)
    className?: string;     // дополнительные CSS-классы
    inline?: boolean;       // если true, рендерится без обертки FormSection, можно группировать
  };
}

// Все поля, исключая вкладки и массивы под-объектов
export type LeafField =
  | TextField
  | NumberField
  | TextareaField
  | SelectField
  | EnumEditorField
  | ArrayEditorField
  | ProbabilisticEffectsField
  | ConverterProbEffectsField
  | CustomField
  | CheckboxField
  | EventConditionField
  | EventEffectField
  | ConverterRatioField
  | EventConditionGroupField
  | EventEffectGroupField
  | GenerateEventGraphField
  ;

export type AnyField = LeafField | TabsFieldSchema | ArraySubFormSchema;

// Схема формы узла
export interface NodeFormSchema {
  nodeType: string;
  fields: AnyField[];
}