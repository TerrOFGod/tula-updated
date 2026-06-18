import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const endSchema: NodeFormSchema = {
  nodeType: "end",
  fields: [
    nameField("End name"),
    {
      key: "endType",
      label: "End Condition Type",
      type: "select",
      defaultValue: "win",
      props: {
        options: [
          { value: "win", label: "Win" },
          { value: "lose", label: "Lose" },
          { value: "draw", label: "Draw" },
        ],
      },
    },
  ],
};