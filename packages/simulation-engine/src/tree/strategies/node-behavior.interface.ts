import { SimNode, NodeState } from "../../core/types";
import { TreeCommitEvent } from "../tree-types";

export interface NodeBehaviorEngineContext {
  getNode(nodeId: string): SimNode | undefined;
  getNodesByName(name: string): Array<{ id: string; state: NodeState | undefined }>;
  getNodeState(nodeId: string): NodeState | undefined;
  setNodeState(nodeId: string, state: NodeState): void;
  commitNodePatch(nodeId: string, data: Record<string, unknown>): void;
  pushEvent(event: TreeCommitEvent): void;
  parameters?: import('@tula/shared-types').Parameter[];
}

export interface NodeBehaviorStrategy {
  withdraw?(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    bufferEntryId?: string
  ): void;

  deposit?(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    depositContext?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    }
  ): void;

  finalize?(
    context: NodeBehaviorEngineContext,
    node: SimNode,
    events: TreeCommitEvent[]
  ): void;
}
