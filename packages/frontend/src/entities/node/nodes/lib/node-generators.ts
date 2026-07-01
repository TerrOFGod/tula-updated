import { Node, Edge, XYPosition } from "@xyflow/react";
import { StructType, Operator, Scope, ValueMode } from "@tula/shared-types";
import { StateType } from "@/shared/types/node-details-types";
import { nanoid } from "nanoid/non-secure";

export function generateChildPool(
  entityId: string,
  entityName: string,
  expanded: boolean,
  state: StateType,
  position: XYPosition
): { newNodes: Node[]; newEdges: Edge[] } {
  const fullName = `${entityName}.${state.name}`;
  const newPool: Node = {
    id: nanoid(),
    type: "poolNode",
    position,
    parentId: entityId,
    extent: "parent",
    data: {
      struct: StructType.Pool,
      label: "0",
      name: fullName,
      type: state.type,
      range: state.range,
      enumValues: state.enumValues,
      listType: state.listType,
      maxItems: state.maxItems ?? 5,
      initialValue: state.initialValue ?? 0,
      value: state.initialValue ?? 0,
      const: false,
      hidden: !expanded,
      parentEntityId: entityId,
      stateId: state.id,
    },
  };

  return { newNodes: [newPool], newEdges: [] };
}

export function generateEventSubgraph(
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
  basePosition: XYPosition,
  existingNodes: Node[]
): { newNodes: Node[]; newEdges: Edge[] } {
  const {
    eventName,
    operator,
    targetEntityId,
    targetStateId,
    stateScope,
    valueMode,
    literalValue,
    valueStateScope,
    valueStateId,
  } = params;

  const newNodes: Node[] = [];
  const newEdges: Edge[] = [];

  const sourceNodeId = nanoid();
  const sourceNode: Node = {
    id: sourceNodeId,
    type: "sourceNode",
    position: { x: basePosition.x, y: basePosition.y },
    data: {
      struct: StructType.Source,
      name: eventName,
      label: "0",
      distributionType: "deterministic",
      triggerEvent: "",
    },
  };

  let targetNodeId: string | null = null;
  let targetNodeType: string | null = null;
  let targetNodeData: Record<string, unknown> | null = null;

  if (stateScope === "self") {
    targetNodeId = nanoid();
    targetNodeType = "referenceNode";
    targetNodeData = {
      struct: StructType.Pool,
      targetNodeId: targetStateId,
      targetNodeName: `ref_${eventName}`,
      label: `→ ${eventName}`,
      name: `ref_${eventName}`,
    };
  } else if (stateScope === "target" && targetEntityId && targetStateId) {
    const targetEntity = existingNodes.find((n) => n.id === targetEntityId);
    if (!targetEntity || targetEntity.type !== "entityNode") return { newNodes: [], newEdges: [] };

    const copiedEntityId = nanoid();
    const copiedEntity: Node = {
      id: copiedEntityId,
      type: "entityNode",
      position: { x: basePosition.x + 200, y: basePosition.y },
      data: {
        ...targetEntity.data,
        name: `${targetEntity.data.name}_copy_${eventName}`,
        states: (targetEntity.data.states as StateType[] | undefined)?.map((s) => ({
          ...s,
          id: nanoid(),
        })) || [],
        events: [],
        expanded: false,
      },
    };

    const originalState = (targetEntity.data.states as StateType[] | undefined)?.find(
      (s) => s.id === targetStateId
    );
    const copiedStateId = (copiedEntity.data.states as StateType[] | undefined)?.find(
      (s) => s.name === originalState?.name
    )?.id;

    if (!copiedStateId) return { newNodes: [], newEdges: [] };

    targetNodeId = nanoid();
    targetNodeType = "referenceNode";
    targetNodeData = {
      struct: StructType.Pool,
      targetNodeId: copiedStateId,
      targetNodeName: `ref_${eventName}`,
      label: `→ ${eventName}`,
      name: `ref_${eventName}`,
    };

    newNodes.push(copiedEntity);
  }

  if (!targetNodeId || !targetNodeData) return { newNodes: [], newEdges: [] };

  const targetNode: Node = {
    id: targetNodeId,
    type: targetNodeType!,
    position: { x: basePosition.x + 150, y: basePosition.y },
    data: targetNodeData,
  };

  const edgeId = nanoid();
  const edge: Edge = {
    id: edgeId,
    source: sourceNodeId,
    target: targetNodeId,
    type: "positionable-edge",
    style: { stroke: operator === "+" ? "#000" : "#00f", strokeWidth: 2 },
    data: {
      edgeBlock: operator === "+" ? "resource" : "trigger",
      edgeSubtype: "default",
      type: "bezier",
      positionHandlers: [],
      toBeDeleted: false,
    },
  };

  let consumerNodeId: string | null = null;
  let consumerEdgeId: string | null = null;

  if (valueMode === "literal" && literalValue !== undefined) {
    consumerNodeId = nanoid();
    const consumerNode: Node = {
      id: consumerNodeId,
      type: "consumerNode",
      position: { x: basePosition.x + 300, y: basePosition.y },
      data: {
        struct: StructType.Consumer,
        name: `${eventName}_consumer`,
        label: "0",
      },
    };
    newNodes.push(consumerNode);

    consumerEdgeId = nanoid();
    const consumerEdge: Edge = {
      id: consumerEdgeId,
      source: targetNodeId,
      target: consumerNodeId,
      type: "positionable-edge",
      style: { stroke: "#000", strokeWidth: 2 },
      data: {
        edgeBlock: "resource",
        edgeSubtype: "default",
        type: "bezier",
        positionHandlers: [],
        toBeDeleted: false,
        value: literalValue,
      },
    };
    newEdges.push(consumerEdge);
  } else if (valueMode === "state" && valueStateId) {
    let valueSourceNodeId: string;
    if (valueStateScope === "self") {
      valueSourceNodeId = valueStateId;
    } else if (valueStateScope === "target" && targetEntityId) {
      const targetEntityCopy = [...existingNodes, ...newNodes].find(
        (n) => n.type === "entityNode" && (n.data.name as string).includes(`_copy_${eventName}`)
      );
      const copiedStateId = (targetEntityCopy?.data.states as StateType[] | undefined)?.find(
        (s) => s.id === valueStateId
      )?.id;
      if (!copiedStateId) return { newNodes: [], newEdges: [] };

      const valueRefNodeId = nanoid();
      const valueRefNode: Node = {
        id: valueRefNodeId,
        type: "referenceNode",
        position: { x: basePosition.x + 300, y: basePosition.y + 80 },
        data: {
          struct: StructType.Pool,
          targetNodeId: copiedStateId,
          targetNodeName: `value_ref_${eventName}`,
          label: `val_${eventName}`,
          name: `val_${eventName}`,
        },
      };
      newNodes.push(valueRefNode);
      valueSourceNodeId = valueRefNodeId;
    } else {
      return { newNodes: [], newEdges: [] };
    }

    consumerNodeId = nanoid();
    const consumerNode: Node = {
      id: consumerNodeId,
      type: "consumerNode",
      position: { x: basePosition.x + 300, y: basePosition.y },
      data: {
        struct: StructType.Consumer,
        name: `${eventName}_consumer`,
        label: "0",
      },
    };
    newNodes.push(consumerNode);

    const modifierEdgeId = nanoid();
    const modifierEdge: Edge = {
      id: modifierEdgeId,
      source: valueSourceNodeId,
      target: consumerNodeId,
      type: "positionable-edge",
      style: { stroke: "#f97316", strokeWidth: 2 },
      data: {
        edgeBlock: "resource",
        edgeSubtype: "modifier",
        type: "bezier",
        positionHandlers: [],
        toBeDeleted: false,
      },
    };
    newEdges.push(modifierEdge);

    consumerEdgeId = nanoid();
    const consumerEdge: Edge = {
      id: consumerEdgeId,
      source: targetNodeId,
      target: consumerNodeId,
      type: "positionable-edge",
      style: { stroke: "#000", strokeWidth: 2 },
      data: {
        edgeBlock: "resource",
        edgeSubtype: "default",
        type: "bezier",
        positionHandlers: [],
        toBeDeleted: false,
        value: 1,
      },
    };
    newEdges.push(consumerEdge);
  }

  newNodes.push(sourceNode, targetNode);
  newEdges.push(edge);

  return { newNodes, newEdges };
}
