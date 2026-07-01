// features/node-details/model/node-details.model.ts
import { AnyField, NodeFormSchema } from "@/features/schema-form/types";
import { formSchemas } from "@/features/schema-form/form-schemas";
import { Node, XYPosition } from "@xyflow/react";
import { AnyNodeData } from "@/entities/node/nodes/model/node.types";
import { StateType } from "@/shared/types/node-details-types";
import { Operator, Scope, ValueMode } from '@tula/shared-types';

// ------------- вспомогательная: рекурсивная замена listType опций -------------
function mapFields<T extends AnyField>(
  fields: T[],
  entityNames: { value: string; label: string }[],
  currentEntityName?: string
): T[] {
  return fields.map((field) => {
    if (field.type === "tabs") {
      return {
        ...field,
        tabs: field.tabs.map((tab) => ({
          ...tab,
          fields: mapFields(tab.fields, entityNames, currentEntityName),
        })),
      } as unknown as T;
    }

    if (field.type === "array-subform") {
      return {
        ...field,
        itemSchema: {
          fields: mapFields(field.itemSchema.fields, entityNames, currentEntityName),
        },
      } as unknown as T;
    }

    if (
      field.type === "select" &&
      (field.key === "listType" || field.key?.endsWith?.(".listType"))
    ) {
      const filteredOptions = currentEntityName
        ? entityNames.filter((opt) => opt.value !== currentEntityName)
        : entityNames;

      return {
        ...field,
        props: {
          ...field.props,
          options: filteredOptions.length ? filteredOptions : [],
        },
      } as unknown as T;
    }

    if (field.type === "select" && field.key === "targetEntityId") {
      return {
        ...field,
        props: {
          ...field.props,
          options: [
            { value: "", label: "Self (affects this entity)" },
            ...entityNames,
          ],
        },
      } as unknown as T;
    }

    return field;
  });
}

export function buildSchema(
  nodeType: string | null,
  entityNames: { value: string; label: string }[],
  currentEntityName?: string,
  isTemplate = false
): NodeFormSchema | null {
  if (!nodeType || !formSchemas[nodeType]) return null;
  
  const base = formSchemas[nodeType];
  // In template mode, remove fields that are not relevant (e.g., "generate-event-graph")
  const fields = isTemplate
    ? base.fields.filter((field) => field.type !== "generate-event-graph")
    : base.fields;
  const enrichedFields = mapFields(fields, entityNames, currentEntityName);
  
  return { ...base, fields: enrichedFields };
}

export function buildContext(
  nodeId: string | null,
  nodeData: Record<string, unknown> | null | undefined,
  createChildPool: (
    parentEntityId: string,
    entityName: string,
    expanded: boolean,
    stateData: StateType,
    position: XYPosition
  ) => void,
  deleteNode: (id: string) => void,
  getNodes: () => Node[],
  addEventSubgraph: (
    params: {
      eventName: string;
      operator: Operator;
      targetEntityId: string | null;
      targetStateId: string | null;
      stateScope: Scope;
      valueMode: ValueMode;
      literalValue?: number;
      valueStateScope?: Scope;
      valueStateId?: string | null;
    },
    parentEntityId: string,
    basePosition: XYPosition
  ) => void,
  entityName?: string,
  expanded?: boolean
) {
  return {
    createChildPool,
    deleteNode,
    getNodes,
    addEventSubgraph,
    nodeId,
    entityName: entityName ?? (nodeData?.name as string) ?? "",
    expanded: expanded ?? (nodeData?.expanded as boolean) ?? false,
    statesLength: (nodeData?.states as unknown[] | undefined)?.length ?? 0,
  };
}
