import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const triggerSchema: NodeFormSchema = {
  nodeType: "trigger",
  fields: [
    nameField("Trigger name"),
    {
      key: "triggerEvent",
      label: "Trigger Event",
      type: "select",                     // заменено
      defaultValue: "",
      props: {
        options: [],                      // опции будут подставлены динамически
        placeholder: "Select deterministic source",
      },
    },
  ],
};