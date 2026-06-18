import { FieldRendererProps } from "../../field-render-props";

export const CustomField = ({ field, value, onChange, context } : FieldRendererProps) => {
    if (field.type !== "custom") return null;
    return <>{field.render(value, (k, v) => onChange(field.key, v), context)}</>;
};