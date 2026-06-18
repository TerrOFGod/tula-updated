import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { SimNode } from "../../core/types";
import { TreeCommitEvent } from "../tree-types";

export class EndBehaviorStrategy implements NodeBehaviorStrategy {
  finalize(
    context: NodeBehaviorEngineContext,
    node: SimNode,
    events: TreeCommitEvent[]
  ): void {
    const endType = String(node.data?.endType ?? "draw").toLowerCase();
    const result =
      endType === "win" || endType === "lose" || endType === "draw"
        ? endType
        : "draw";

    events.push({
      type: "GAME_END",
      nodeId: node.id,
      result,
    });
  }
}
