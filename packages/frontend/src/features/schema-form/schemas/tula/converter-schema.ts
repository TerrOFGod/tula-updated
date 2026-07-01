import { type } from "os";
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const converterSchema: NodeFormSchema = {
  nodeType: "converter",
  fields: [
    nameField("Converter name"),
  ],
};