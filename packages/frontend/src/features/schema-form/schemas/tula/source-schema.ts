import { NodeFormSchema } from "../../types";

export const sourceSchema: NodeFormSchema = {
  nodeType: "source",
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          value: "main",
          label: "Main",
          fields: [
            { key: "name", label: "Name", type: "text", defaultValue: "" },
          ],
        },
        {
          value: "distribution",
          label: "Distribution",
          fields: [
            {
              key: "distributionType",
              label: "Distribution Type",
              type: "select",
              defaultValue: "deterministic",
              props: {
                options: [
                  { value: "deterministic", label: "Deterministic" },
                  { value: "normal", label: "Normal" },
                  { value: "exponential", label: "Exponential" },
                  { value: "temporal", label: "Temporal" },
                ],
              },
            },
            // --- deterministic triggerEvent
            {
              key: "triggerEvent",
              label: "Trigger Event",
              type: "text",
              conditional: (d) => d.distributionType === "deterministic",
              defaultValue: "",
            },
            // --- normal: mean, stddev
            {
              key: "mean",
              label: "Mean",
              type: "number",
              conditional: (d) => d.distributionType === "normal",
              defaultValue: 0,
            },
            {
              key: "stddev",
              label: "Std Dev",
              type: "number",
              conditional: (d) => d.distributionType === "normal",
              defaultValue: 1,
            },
            // --- exponential: rate
            {
              key: "rate",
              label: "Rate",
              type: "number",
              conditional: (d) => d.distributionType === "exponential",
              defaultValue: 1,
            },
            // --- temporal: startTurn, interval
            {
              key: "startTurn",
              label: "Start Turn",
              type: "number",
              conditional: (d) => d.distributionType === "temporal",
              defaultValue: 1,
            },
            {
              key: "interval",
              label: "Interval (turns)",
              type: "number",
              conditional: (d) => d.distributionType === "temporal",
              defaultValue: 1,
            },
          ],
        },
      ],
    },
  ],
};