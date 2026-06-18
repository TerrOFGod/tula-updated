import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const consumerSchema: NodeFormSchema = {
  nodeType: "consumer",
  fields: [
    nameField("Consumer name"),
  ],
};