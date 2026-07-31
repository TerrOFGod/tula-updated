import { NodeBehaviorStrategy } from "./node-behavior.interface";
import { PoolBehaviorStrategy } from "./pool.behavior";
import { DelayBehaviorStrategy } from "./delay.behavior";
import { ConsumerBehaviorStrategy } from "./consumer.behavior";
import { EndBehaviorStrategy } from "./end.behavior";
import { spawnerBehavior } from "./spawner.behavior";

export class NodeBehaviorRegistry {
  private static instance: NodeBehaviorRegistry;
  private behaviors = new Map<string, NodeBehaviorStrategy>();

  private constructor() {
    this.behaviors.set("pool", new PoolBehaviorStrategy());
    this.behaviors.set("delay", new DelayBehaviorStrategy());
    this.behaviors.set("consumer", new ConsumerBehaviorStrategy());
    this.behaviors.set("end", new EndBehaviorStrategy());
    this.behaviors.set("spawner", spawnerBehavior);
  }

  public static getInstance(): NodeBehaviorRegistry {
    if (!NodeBehaviorRegistry.instance) {
      NodeBehaviorRegistry.instance = new NodeBehaviorRegistry();
    }
    return NodeBehaviorRegistry.instance;
  }

  public getBehavior(nodeType: string): NodeBehaviorStrategy | undefined {
    return this.behaviors.get(nodeType.toLowerCase());
  }
}
