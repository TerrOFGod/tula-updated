import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { clampInt } from "../../utils";

export class PoolBehaviorStrategy implements NodeBehaviorStrategy {
  withdraw(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number
  ): void {
    const node = context.getNode(nodeId);
    if (!node) return;

    if (node.data?.const === true) return;
    const state = context.getNodeState(nodeId);
    if (!state || state.type !== "pool") return;

    const delta = clampInt(amount);
    const nextValue = Math.max(0, state.value - delta);
    state.value = nextValue;
    context.setNodeState(nodeId, state);

    if (context.hasPatchConsumers !== false) {
      context.commitNodePatch(nodeId, {
        value: nextValue,
        label: String(nextValue),
      });
    }
  }

  deposit(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number
  ): void {
    const node = context.getNode(nodeId);
    if (!node) return;

    if (node.data?.const === true) return;
    const state = context.getNodeState(nodeId);
    if (!state || state.type !== "pool") return;

    const delta = clampInt(amount);
    const nextValue = Math.max(0, state.value + delta);
    state.value = nextValue;
    context.setNodeState(nodeId, state);

    if (context.hasPatchConsumers !== false) {
      context.commitNodePatch(nodeId, {
        value: nextValue,
        label: String(nextValue),
      });
    }
  }
}
