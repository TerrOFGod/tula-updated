import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { clampInt } from "../../utils";

let delayItemSeq = 0;

function countReady(buffer: Array<{ amount: number; remainingSteps: number }>): number {
  let count = 0;
  for (let i = 0; i < buffer.length; i++) {
    const e = buffer[i];
    if (e.remainingSteps <= 0 && e.amount > 0) count++;
  }
  return count;
}

export class DelayBehaviorStrategy implements NodeBehaviorStrategy {
  withdraw(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    bufferEntryId?: string
  ): void {
    if (!bufferEntryId) return;

    const node = context.getNode(nodeId);
    if (!node) return;

    const state = context.getNodeState(nodeId);
    if (!state || state.type !== "delay") return;

    const idx = state.buffer.findIndex((e) => e.id === bufferEntryId);
    if (idx === -1) return;
    const entry = state.buffer[idx];
    if (entry.amount <= 0 || entry.remainingSteps > 0) return;

    const delta = clampInt(amount);
    entry.amount -= delta;
    if (entry.amount <= 0) {
      state.buffer.splice(idx, 1);
    }

    context.setNodeState(nodeId, state);
    if (context.hasPatchConsumers !== false) {
      context.commitNodePatch(nodeId, {
        buffer: state.buffer,
        bufferSize: state.buffer.length,
        readyCount: countReady(state.buffer),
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

    const delaySteps =
      typeof node.data?.delaySteps === "number"
        ? node.data.delaySteps
        : typeof node.data?.delay === "number"
        ? node.data.delay
        : 1;

    let state = context.getNodeState(nodeId);
    if (!state || state.type !== "delay") {
      state = { type: "delay", buffer: [] };
      context.setNodeState(nodeId, state);
    }

    const delta = clampInt(amount);
    state.buffer.push({
      id: `d_${++delayItemSeq}`,
      amount: delta,
      remainingSteps: Math.max(0, Math.floor(delaySteps)),
    });

    context.setNodeState(nodeId, state);
    if (context.hasPatchConsumers !== false) {
      context.commitNodePatch(nodeId, {
        buffer: state.buffer,
        bufferSize: state.buffer.length,
        readyCount: countReady(state.buffer),
      });
    }
  }
}
