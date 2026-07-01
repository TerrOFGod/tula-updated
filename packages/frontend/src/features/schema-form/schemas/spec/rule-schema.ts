import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const ruleSchema: NodeFormSchema = {
  nodeType: "rule",
  fields: [
    nameField("Rule name"),
    {
      key: "when",
      label: "When (condition)",
      type: "textarea",
      defaultValue: "",
    },
    { key: "effect", label: "Effect", type: "textarea", defaultValue: "" },
  ],
};