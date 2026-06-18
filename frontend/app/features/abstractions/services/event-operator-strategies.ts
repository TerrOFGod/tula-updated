import { createEdge } from "../factories/edge.factory";
import { createConsumerNode } from "../factories/node-factories";
import { Node } from "@xyflow/react";
import { AbstractEventEffect } from "../types";
import { CreateReferenceNodeResult } from "../types/instantiation.types";
import { GraphInstantiationBuilder } from "./graph-instantiation-builder";

interface PositiveEffectParams {
  effect: AbstractEventEffect;
  sourceNode: Node<{ generationRate?: number; [key: string]: unknown }>;
  sourceId: string;
  valueResult: CreateReferenceNodeResult | null;
  builder: GraphInstantiationBuilder;
}

interface NegativeEffectParams {
  effect: AbstractEventEffect;
  entityNodeId: string;
  targetReferenceNode: Node;
  valueResult: CreateReferenceNodeResult | null;
  builder: GraphInstantiationBuilder;
}

export const handlePositiveEffect = ({
  effect,
  sourceNode,
  sourceId,
  valueResult,
  builder,
}: PositiveEffectParams) => {
  if (effect.literalValue) {
    sourceNode.data.generationRate =
      effect.literalValue;

    return;
  }

  if (!valueResult) {
    return;
  }

  const {
    referenceNode,
    pendingReference,
  } = valueResult;

  builder.addNode(referenceNode);

  if (pendingReference) {
    builder.addPendingReference(
      pendingReference,
    );
  }

  builder.addEdge(
    createEdge({
      source: referenceNode.id,
      target: sourceId,
      edgeBlock: "resource",
      edgeSubtype: "modifier",
    }),
  );
};

export const handleNegativeEffect = ({
  effect,
  entityNodeId,
  targetReferenceNode,
  valueResult,
  builder,
}: NegativeEffectParams) => {
  const consumerNode = createConsumerNode(
    entityNodeId,
    effect.literalValue ?? 1,
  );

  builder.addNode(consumerNode);

  builder.addEdge(
    createEdge({
      source: targetReferenceNode.id,
      target: consumerNode.id,
      edgeBlock: "resource",
    }),
  );

  if (effect.literalValue) {
    return;
  }

  if (!valueResult) {
    return;
  }

  const {
    referenceNode,
    pendingReference,
  } = valueResult;

  builder.addNode(referenceNode);

  if (pendingReference) {
    builder.addPendingReference(
      pendingReference,
    );
  }

  builder.addEdge(
    createEdge({
      source: referenceNode.id,
      target: consumerNode.id,
      edgeBlock: "resource",
      edgeSubtype: "modifier",
    }),
  );
};

export const operatorStrategies = {
  "+": handlePositiveEffect,
  "-": handleNegativeEffect,
};