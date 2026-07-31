import { Node } from "@xyflow/react";
import { StructType } from '@tula/shared-types';

export interface NodeCreator {
  supports(struct: StructType): boolean;
  create(
    id: string,
    position: { x: number; y: number },
    struct?: StructType
  ): Node;
}

class SourceNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Source;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "sourceNode",
      data: {
        label: "0",
        struct: StructType.Source,
        name: "",
        triggerEvent: "",
      },
    };
  }
}

class PoolNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Pool;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "poolNode",
      data: {
        label: "0",
        struct: StructType.Pool,
        name: "",
        type: "int",
        range: [0, 100],
        enumValues: [],
        listType: "",
        maxItems: 5,
        initialValue: 0,
        value: 0,
        const: false,
      },
    };
  }
}

class ConverterNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Converter;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "converterNode",
      data: {
        label: "0",
        struct: StructType.Converter,
        name: "",
      },
    };
  }
}

class GateNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Gate;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "gateNode",
      data: {
        label: "0",
        struct: StructType.Gate,
        name: "",
        gateType: "probabilistic",
      },
    };
  }
}

class DelayNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Delay;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "delayNode",
      data: {
        label: "0",
        struct: StructType.Delay,
        name: "",
        delaySteps: 1,
      },
    };
  }
}

class EndNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.End;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "endNode",
      data: {
        label: "0",
        struct: StructType.End,
        name: "",
        endType: "win",
      },
    };
  }
}

class TriggerNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Trigger;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "triggerNode",
      data: {
        label: "0",
        struct: StructType.Trigger,
        name: "",
        triggerEvent: "",
      },
    };
  }
}

class EntityNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Entity;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "entityNode",
      data: {
        label: "0",
        struct: StructType.Entity,
        expanded: false,
        name: "",
        states: [],
        events: [],
      },
    };
  }
}

class StateNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.State;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "stateNode",
      data: {
        label: "0",
        struct: StructType.State,
        name: "",
        valueType: "int",
        range: [0, 100],
        listType: "",
        maxItems: 5,
        initialValue: 0,
      },
    };
  }
}

class EventNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Event;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "eventNode",
      data: {
        label: "0",
        struct: StructType.Event,
        name: "",
        requires: "",
        effect: "",
        probability: 0.5,
      },
    };
  }
}

class RuleNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Rule;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "ruleNode",
      data: {
        label: "0",
        struct: StructType.Rule,
        name: "",
        when: "",
        effect: "",
      },
    };
  }
}

class OperatorNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Operator;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "operatorNode",
      data: {
        label: "0",
        struct: StructType.Operator,
        operator: "X",
      },
    };
  }
}

class SpawnerNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Spawner;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "spawnerNode",
      data: {
        label: "0",
        struct: StructType.Spawner,
      },
    };
  }
}

class DefaultNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return true;
  }
  create(
    id: string,
    position: { x: number; y: number },
    struct?: StructType
  ): Node {
    const structVal = struct ?? StructType.Pool;
    return {
      id,
      position,
      type: structVal.toLowerCase() + "Node",
      data: {
        label: "0",
        struct: structVal,
        name: "",
      },
    };
  }
}

export class NodeCreatorRegistry {
  private static instance: NodeCreatorRegistry;
  private creators: NodeCreator[] = [];
  private fallback: DefaultNodeCreator = new DefaultNodeCreator();

  private constructor() {
    this.creators.push(new SourceNodeCreator());
    this.creators.push(new PoolNodeCreator());
    this.creators.push(new ConverterNodeCreator());
    this.creators.push(new GateNodeCreator());
    this.creators.push(new DelayNodeCreator());
    this.creators.push(new EndNodeCreator());
    this.creators.push(new TriggerNodeCreator());
    this.creators.push(new EntityNodeCreator());
    this.creators.push(new StateNodeCreator());
    this.creators.push(new EventNodeCreator());
    this.creators.push(new RuleNodeCreator());
    this.creators.push(new OperatorNodeCreator());
    this.creators.push(new SpawnerNodeCreator());
  }

  public static getInstance(): NodeCreatorRegistry {
    if (!NodeCreatorRegistry.instance) {
      NodeCreatorRegistry.instance = new NodeCreatorRegistry();
    }
    return NodeCreatorRegistry.instance;
  }

  public createNode(
    struct: StructType,
    id: string,
    position: { x: number; y: number }
  ): Node {
    const creator = this.creators.find((c) => c.supports(struct));
    if (creator) {
      return creator.create(id, position, struct);
    }
    return this.fallback.create(id, position, struct);
  }
}

