import { AnyField, LeafField } from "./types";

export const fullWidth = (field: AnyField) => ({ ...field, layout: { colSpan: 2 } }) as LeafField;
export const halfWidth = (field: AnyField) => ({ ...field, layout: { colSpan: 1 } }) as LeafField;
export const inlineGroup = (fields: AnyField[], groupName: string) =>
  fields.map(f => ({ ...f, layout: { ...f.layout, inline: true }, group: groupName })) as LeafField[];