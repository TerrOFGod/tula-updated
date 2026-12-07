import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { clampInt, getNodeType } from "../../utils";

export class ConsumerBehaviorStrategy implements NodeBehaviorStrategy {
  deposit(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    depositContext?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    }
  ): void {
    const targetPoolId =
      typeof depositContext?.targetPoolId === "string" &&
      depositContext.targetPoolId.trim().length > 0
        ? depositContext.targetPoolId.trim()
        : undefined;

    if (!targetPoolId) return;

    const poolNode = context.getNode(targetPoolId);
    if (!poolNode || getNodeType(poolNode) !== "pool") return;
    if (poolNode.data?.const === true) return;

    const poolState = context.getNodeState(targetPoolId);
    if (!poolState || poolState.type !== "pool") return;

    const delta = clampInt(amount);
    const nextValue = Math.max(0, poolState.value - delta);
    poolState.value = nextValue;
    context.setNodeState(targetPoolId, poolState);

    if (context.hasPatchConsumers !== false) {
      context.commitNodePatch(targetPoolId, {
        value: nextValue,
        label: String(nextValue),
      });
    }
  }
}
