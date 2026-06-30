import { AbstractStateType } from '@tula/shared-types';
import { fullWidth } from "../../layout-helpers";
import { AnyField, LeafField, NodeFormSchema } from "../../types";
import {
  checkboxField,
  nameField,
  numberField,
  selectField,
} from "../basics/basic-fields";

import { GenerateEventGraphButton } from "@/app/features/node-details/components/generate-event-graph-button";

export const entitySchema: NodeFormSchema = {
  nodeType: "entity",
  fields: [
    fullWidth(nameField("Entity name")),
    {
      type: "array-subform",
      key: "states",
      label: "States",
      addLabel: "Add State",
      itemLabel: (item) => (item.name as string) || "New State",
      itemSchema: {
        fields: [
          fullWidth(nameField("State name")),
          {
            key: "type",
            label: "Type",
            type: "select",
            defaultValue: AbstractStateType.Int,
            props: {
              options: [
                {
                  value: AbstractStateType.Int,
                  label: "Integer",
                },
                {
                  value: AbstractStateType.Enum,
                  label: "Enumeration",
                },
                {
                  value: AbstractStateType.List,
                  label: "List",
                },
              ],
            },
          },
          {
            key: "range.0",
            label: "Min",
            type: "number",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.Int,
            defaultValue: 0,
          },
          {
            key: "range.1",
            label: "Max",
            type: "number",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.Int,
            defaultValue: 100,
          },
          {
            key: "enumValues",
            label: "Enum Values",
            type: "enum-editor",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.Enum,
            defaultValue: [],
          }, // listType будет динамически дополнен опциями
          {
            key: "listType",
            label: "Entity Type",
            type: "select",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.List,
            defaultValue: "",
            props: {
              options: [],
              placeholder: "Select entity",
            },
          },
          {
            key: "maxItems",
            label: "Max Items",
            type: "number",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.List,
            defaultValue: 5,
          },
        ],
      },
      onAdd: (newItem, context) => {
        const ctx = context as {
          createChildPool?: (
            nodeId: string,
            entityName: string | undefined,
            expanded: boolean | undefined,
            stateData: Record<string, unknown>,
            position: { x: number; y: number }
          ) => void;
          nodeId?: string;
          entityName?: string;
          expanded?: boolean;
          statesLength?: number;
        } | undefined;
        if (!ctx) return;
        const { createChildPool, nodeId, entityName, expanded } = ctx;
        if (createChildPool && nodeId) {
          const stateData = {
            ...newItem,
            id: (newItem.id as string) || crypto.randomUUID(),
          };
          const totalCount = (ctx.statesLength || 0) + 1;
          const cols = Math.ceil(Math.sqrt(totalCount));
          const step = 80;
          const index = totalCount - 1;
          const row = Math.floor(index / cols);
          const col = index % cols;
          createChildPool(nodeId, entityName, expanded, stateData, {
            x: col * step,
            y: row * step,
          });
        }
      },
      onRemove: (removedItem, index, context) => {
        const ctx = context as {
          deleteNode?: (nodeId: string) => void;
          getNodes?: () => Array<{ id: string; type?: string; data?: Record<string, unknown> }>;
          nodeId?: string;
        } | undefined;
        if (!ctx) return;
        const { deleteNode, getNodes, nodeId } = ctx;
        if (deleteNode && getNodes && nodeId) {
          const allNodes = getNodes();
          const nodeToDelete = allNodes.find(
            (n) =>
              n.type === "poolNode" &&
              n.data?.parentEntityId === nodeId &&
              n.data?.stateId === removedItem.id,
          );
          if (nodeToDelete) deleteNode(nodeToDelete.id);
        }
      },
    },
    {
      type: "array-subform",
      key: "events",
      label: "Events",
      addLabel: "Add Event",
      itemLabel: (item) => (item.name as string) || "New Event",
      itemSchema: {
        fields: 
        [
          fullWidth(nameField("Event name")),
          fullWidth(selectField("targetEntityId", "Target Entity", {
            options: [],  // будут заполнены динамически
            placeholder: "Select target entity",
          })),
          // ✨ Условие – одним блоком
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
          /** * PROBABILITIES */
          fullWidth({
            key: "probabilisticEffects",
            label: "Probabilistic Effects",
            type: "probabilistic-effects",
            defaultValue: [],
          }),
            {
              type: "generate-event-graph",
              key: "generateGraphButton",
              label: "",
            },
        ],
      },
    },
  ],
};
