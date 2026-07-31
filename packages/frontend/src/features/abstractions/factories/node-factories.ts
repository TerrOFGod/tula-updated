import { nanoid } from "nanoid/non-secure";
import { StructType } from '@tula/shared-types';
import { EntityAbstraction, AbstractEvent } from "../types";

export const createEntityNode = (
  abstraction: EntityAbstraction,
  entityNodeId: string,
  position: { x: number; y: number },
) => ({
  id: entityNodeId,
  type: "entityNode",
  position,
  data: {
    struct: StructType.Entity,
    name: abstraction.name,
    label: abstraction.name,
    expanded: true,
    templateId: abstraction.id,
    concreteBindings: {
      states: {},
      events: {},
    },
  },
});

export const createStateNodes = (
  abstraction: EntityAbstraction,
  entityNodeId: string,
) => {
  return abstraction.states.map((state, idx) => ({
    id: nanoid(),
    type: "poolNode",
    position: {
      x: (idx % 3) * 100,
      y: Math.floor(idx / 3) * 80,
    },
    parentId: entityNodeId,
    extent: "parent" as const,
    data: {
      struct: StructType.Pool,
      name: state.name,
      label: "0",
      type: state.type,
      range: state.range,
      enumValues: state.enumValues,
      listType: state.listType,
      maxItems: state.maxItems,
      initialValue: state.initialValue ?? 0,
      value: state.initialValue ?? 0,
      sendAmount: undefined,
      const: false,
      abstractStateId: state.id,
      concreteTargetPoolId: null,
    },
  }));
};

export const createStateIdMap = (
  abstraction: EntityAbstraction,
  stateNodes: Array<{ id: string }>,
) => {
  return abstraction.states.reduce<Record<string, string>>(
    (acc, state, idx) => {
      acc[state.id] = stateNodes[idx].id;
      return acc;
    },
    {},
  );
};

export const createSourceNode = (
  entityNodeId: string,
  name: string,
  sourceId: string,
  distributionType: string = "temporal"
) => ({
  id: sourceId,
  type: "sourceNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Source,
    name: name,
    label: name,
    generationRate: 1,
    distributionType,
    triggerEvent: "",
  },
});

export const createTriggerNode = (
  entityNodeId: string,
  name: string,
  triggerEvent: string,
  id: string = nanoid(),
) => ({
  id,
  type: "triggerNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Trigger,
    name,
    label: name,
    triggerEvent,
  },
});

export const createConsumerNode = (
  entityNodeId: string,
  amount: number,
) => ({
  id: nanoid(),
  type: "consumerNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Consumer,
    consumptionAmount: amount,
  },
});

export const createEventNode = (
  entityNodeId: string,
  name: string,
  id: string = nanoid(),
) => ({
  id,
  type: "eventNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Event,
    name,
    label: name,
    expanded: true,
  },
});

export const createGateNode = (
  entityNodeId: string,
  name: string,
  gateType: string = "deterministic",
  id: string = nanoid(),
) => ({
  id,
  type: "gateNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Gate,
    name,
    label: name,
    gateType, // 'deterministic' or 'probabilistic'
  },
});

export const createSpawnerNode = (
  entityNodeId: string,
  name: string = "Spawner",
  id: string = nanoid(),
) => ({
  id,
  type: "spawnerNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Spawner,
    name,
    label: name,
  },
});

