import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { clampInt } from "../../utils";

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

    const entry = state.buffer.find((e) => e.id === bufferEntryId);
    if (!entry || entry.amount <= 0 || entry.remainingSteps > 0) return;

    const delta = clampInt(amount);
    entry.amount -= delta;
    if (entry.amount <= 0) {
      state.buffer = state.buffer.filter((e) => e.id !== bufferEntryId);
    }

    context.setNodeState(nodeId, state);
    context.commitNodePatch(nodeId, {
      buffer: state.buffer,
      bufferSize: state.buffer.length,
      readyCount: state.buffer.filter(
        (e) => e.remainingSteps <= 0 && e.amount > 0
      ).length,
    });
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
      id:
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      amount: delta,
      remainingSteps: Math.max(0, Math.floor(delaySteps)),
    });

    context.setNodeState(nodeId, state);
    context.commitNodePatch(nodeId, {
      buffer: state.buffer,
      bufferSize: state.buffer.length,
      readyCount: state.buffer.filter(
        (e) => e.remainingSteps <= 0 && e.amount > 0
      ).length,
    });
  }
}
