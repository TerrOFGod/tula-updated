import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const poolSchema: NodeFormSchema = {
  nodeType: "pool",
  fields: [
    nameField("Pool name"),
    {
      key: "type",
      label: "Value Type",
      type: "select",
      defaultValue: "int",
      props: {
        options: [
          { value: "int", label: "Integer" },
          { value: "enum", label: "Enumeration" },
          { value: "list", label: "List" },
        ],
      },
    },
    {
      key: "range.0",
      label: "Min",
      type: "number",
      conditional: (d) => d.type === "int",
      defaultValue: 0,
    },
    {
      key: "range.1",
      label: "Max",
      type: "number",
      conditional: (d) => d.type === "int",
      defaultValue: 100,
    },
    {
      key: "enumValues",
      label: "Enum Values",
      type: "enum-editor",
      conditional: (d) => d.type === "enum",
      defaultValue: [],
    },
    {
      key: "listType",
      label: "Entity Type",
      type: "select",
      conditional: (d) => d.type === "list",
      defaultValue: "",
      props: { options: [], placeholder: "Select entity" }, // опции будут динамически подставлены
    },
    {
      key: "maxItems",
      label: "Max Items",
      type: "number",
      conditional: (d) => d.type === "list",
      defaultValue: 5,
    },
    {
      key: "initialValue",
      label: "Initial Value",
      type: "number",
      defaultValue: 0,
    },
    {
      key: "const",
      label: "Constant value (cannot be changed during simulation)",
      type: "checkbox",
      defaultValue: false,
    },
    { key: "value", label: "Current Value", type: "number", disabled: true },
  ],
};