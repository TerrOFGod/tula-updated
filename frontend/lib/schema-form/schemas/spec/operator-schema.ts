import { NodeFormSchema } from "../../types";

export const operatorSchema: NodeFormSchema = {
  nodeType: "operator",
  fields: [
    {
      key: "operator",
      label: "Operator",
      type: "select",
      defaultValue: "X",
      props: {
        options: [
          { value: "X", label: "X (Next)" },
          { value: "F", label: "F (Future)" },
          { value: "G", label: "G (Globally)" },
          { value: "U", label: "U (Until)" },
        ],
      },
    },
    // имя оператора не предусмотрено в исходнике, но можно добавить nameField() при желании
  ],
};