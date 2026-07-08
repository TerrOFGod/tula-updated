import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const gateSchema: NodeFormSchema = {
  nodeType: "gate",
  fields: [
    nameField("Gate name"),
    {
      key: "gateType",
      label: "Routing Type",
      type: "select",
      defaultValue: "probabilistic",
      props: {
        options: [
          { value: "probabilistic", label: "Probabilistic" },
          { value: "conditional", label: "Conditional" },
          { value: "deterministic", label: "Deterministic" },
        ],
      },
    },
    {
      key: "condition",
      label: "Condition",
      type: "textarea",
      conditional: (d) => d.gateType === "conditional",
      defaultValue: "",
    },
  ],
};