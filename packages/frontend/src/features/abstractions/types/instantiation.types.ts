import { Operator } from '@tula/shared-types';
import { Node } from "@xyflow/react";

export type PendingReference = {
  sourceId: string;
  referenceNodeId: string;
  operator: Operator;
  expectedAbstractionName: string;
  expectedStateName: string;
};

export type CreateReferenceNodeResult = {
  referenceNode: Node;
  pendingReference?: PendingReference;
};
