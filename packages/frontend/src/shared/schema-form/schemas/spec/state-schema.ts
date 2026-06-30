import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const stateSchema: NodeFormSchema = {
  nodeType: "state",
  fields: [
    nameField("State name"),
    {
      key: "valueType",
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
      conditional: (d) => d.valueType === "int",
      defaultValue: 0,
    },
    {
      key: "range.1",
      label: "Max",
      type: "number",
      conditional: (d) => d.valueType === "int",
      defaultValue: 100,
    },
    {
      key: "enumValues",
      label: "Enum Values",
      type: "enum-editor",
      conditional: (d) => d.valueType === "enum",
      defaultValue: [],
    },
    // listType динамический
    {
      key: "listType",
      label: "Entity Type",
      type: "select",
      conditional: (d) => d.valueType === "list",
      defaultValue: "",
      props: { options: [], placeholder: "Select entity" },
    },
    {
      key: "maxItems",
      label: "Max Items",
      type: "number",
      conditional: (d) => d.valueType === "list",
      defaultValue: 5,
    },
    {
      key: "initialValue",
      label: "Initial Value",
      type: "number",
      defaultValue: 0,
    },
  ],
};