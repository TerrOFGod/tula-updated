import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const delaySchema: NodeFormSchema = {
  nodeType: "delay",
  fields: [
    nameField("Delay name"),
    {
      key: "delaySteps",
      label: "Delay Steps",
      type: "number",
      defaultValue: 1,
      props: { min: 0 },
    },
  ],
};