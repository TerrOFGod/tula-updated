import { Node } from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";

import {
  CreateReferenceNodeResult,
} from "../types/instantiation.types";
import { Operator } from '@tula/shared-types';

interface StateNode {
  id: string;
  data: {
    name: string;
    label: string;
    abstractStateId: string;
    [key: string]: unknown;
  };
}

interface CreateReferenceNodeParams {
  entityNodeId: string;
  sourceId: string;
  operator: '+' | '-';
  stateScope: string;
  stateId?: string | null;
  stateName?: string;
  expectedAbstractionName?: string;
  stateNodes: StateNode[];
  stateIdMap: Record<string, string>;
}

export const createReferenceNode = ({
  entityNodeId,
  sourceId,
  operator,
  stateScope,
  stateId,
  stateName,
  expectedAbstractionName,
  stateNodes,
  stateIdMap,
}: CreateReferenceNodeParams): CreateReferenceNodeResult | null => {
  const refNodeId = nanoid();

  if (stateScope === "self") {
    const cleanStateName = stateName?.replace(/^Self\./, '');
    let stateIdCorr = stateId;
    if (!stateIdCorr || !stateIdMap[stateIdCorr]) {
      stateIdCorr = stateNodes.find((n) => n.data.name === cleanStateName)?.data?.abstractStateId;
    }
    console.log("Creating reference node with self scope:", {
      stateIdMap,
      stateId,
      stateName,
      stateIdCorr,
    });
    if (!stateIdCorr || !stateIdMap[stateIdCorr]) {
      console.warn(`Local state ${stateName} not found, falling back to pending reference`);
      // Fallback to pending reference (acts like target scope)
    } else {
      const targetPoolId = stateIdMap[stateIdCorr];

      const targetPoolNode = stateNodes.find(
        (n) => n.id === targetPoolId,
      );

      if (targetPoolNode) {
        return {
          referenceNode: {
            id: refNodeId,
            type: "referenceNode",
            position: {
              x: 250 + Math.random() * 50,
              y: 150 + Math.random() * 50,
            },
            parentId: entityNodeId,
            extent: "parent" as const,
            data: {
              targetNodeId: targetPoolId,
              targetNodeName: targetPoolNode.data.name,
              label: targetPoolNode.data.label,
              name: `ref_${stateScope}.${targetPoolNode.data.name}`,
              pending: false,
            },
          } as Node,
        };
      }
    }

  }

  const referenceNode: Node = {
    id: refNodeId,
    type: "referenceNode",
    position: {
      x: 250 + Math.random() * 50,
      y: 150 + Math.random() * 50,
    },
    parentId: entityNodeId,
    extent: "parent" as const,
    data: {
      targetNodeId: null,
      targetNodeName: `pending_${expectedAbstractionName}`,
      label: `? → ${expectedAbstractionName}`,
      name: `pending_${expectedAbstractionName}`,
      pending: true,
      expectedAbstractionName,
      expectedStateName: stateName,
      operator,
    },
  };

  return {
    referenceNode,
    pendingReference: {
      sourceId,
      referenceNodeId: refNodeId,
      operator: operator as Operator,
      expectedAbstractionName: expectedAbstractionName ?? "",
      expectedStateName: stateName ?? "",
    },
  };
};
