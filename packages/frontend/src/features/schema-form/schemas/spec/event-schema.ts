import { fullWidth } from "../../layout-helpers";
import { NodeFormSchema } from "../../types";
import { nameField, selectField } from "../basics/basic-fields";

export const eventSchema: NodeFormSchema = {
  nodeType: "event",

  fields: [
    {
      type: "tabs",

      tabs: [
        {
          value: "main",
          label: "Main",

          fields: [
            nameField("Event name"),
            fullWidth(selectField("targetEntityId", "Target Entity", {
    options: [],  // будут заполнены динамически
    placeholder: "Select target entity",
  })),

            fullWidth({
              type: 'event-condition-group',
              key: 'dummy-condition', // ключ не используется, данные берутся из родительского объекта
              label: 'Condition',
              defaultValue: {},
            }),
            // ✨ Эффект – одним блоком
            fullWidth({
              type: 'event-effect-group',
              key: 'dummy-effect',
              label: 'Effect',
              defaultValue: {},
            }),
          ],
        },

        /**
         * PROBABILITIES
         */
        {
          value: "probabilistic",
          label: "Probabilities",

          fields: [
            {
              key: "probabilisticEffects",
              label: "Probabilistic Effects",
              type: "probabilistic-effects",
              defaultValue: [],
            },
          ],
        },
      ],
    },
  ],
};