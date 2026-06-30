import { nanoid } from "nanoid/non-secure";

import { createReferenceNode } from "../factories/reference-node.factory";
import { createSourceNode, createTriggerNode } from "../factories/node-factories";
import { createEdge } from "../factories/edge.factory";

import { operatorStrategies } from "./event-operator-strategies";
import { AbstractEvent } from "../types";
import { StructType } from '@tula/shared-types';
import { GraphInstantiationBuilder } from "./graph-instantiation-builder";
import { EdgeBlock, EdgeSubtype, Scope } from '@tula/shared-types';

interface BuildEventGraphParams {
  event: AbstractEvent;
  entityNodeId: string;
  stateNodes: {
    id: string;
    type: string;
    position: {
      x: number;
      y: number;
    };
    parentId: string;
    extent: "parent";
    data: {
      struct: StructType;
      name: string;
      label: string;
      type: "list" | "int" | "enum";
      range?: [number, number];
      enumValues?: string[];
      listType?: string;
      maxItems?: number;
      initialValue: number;
      value: number;
      sendAmount?: number;
      const: boolean;
      abstractStateId: string;
      concreteTargetPoolId: null;
    };
  }[];
  stateIdMap?: Record<string, string>;
  builder?: GraphInstantiationBuilder;
}

export const buildEventGraph = ({
  event,
  entityNodeId,
  stateNodes,
  stateIdMap,
  builder,
}: BuildEventGraphParams) => {
  // Если у события нет эффектов, нам нечего строить
  if (!event.effects || event.effects.length === 0 || !builder) {
    return;
  }

  // 1. Создаем Главный Source Node (стартер всего события)
  const mainSourceId = nanoid();
  const mainSourceNode = createSourceNode(
    entityNodeId,
    event.name,
    mainSourceId
  );

  builder.addNode(mainSourceNode);
  event.effects.forEach((effect, index) => {
    console.log(`Processing effect ${index + 1} for event "${event.name}":`, { effect });
    // Уникальный идентификатор триггера для связки Trigger Node -> Effect Source Node
    const effectTriggerEventName = `${effect.targetStateScope}.${effect.targetStateName} ${effect.operator} ${effect.valueMode === "literal" ? effect.literalValue : `${effect.valueStateScope ?? Scope.Self}.${effect.valueStateName}`}`;

    //--- Создаем id для всех узлов субграфа
    const triggerNodeId = nanoid();
    const effectSourceId = nanoid();

    // --- А) Создаем Trigger Node ---
    const triggerNode = createTriggerNode(
      entityNodeId,
      `Trigger: ${effectTriggerEventName}`,
      effectSourceId,
      triggerNodeId
    );
    builder.addNode(triggerNode);

    // --- Б) Соединяем Главный Source с Trigger Node ---
    const triggerEdgeSubtype = effect.probabilistic ? EdgeSubtype.Probabilistic : EdgeSubtype.Default;
    builder.addEdge(
      createEdge({
        source: mainSourceId,
        target: triggerNodeId,
        edgeBlock: EdgeBlock.Trigger,
        edgeSubtype: triggerEdgeSubtype,
        probabilityValue: effect.probabilistic ? effect.probability : undefined,
      })
    );

    // --- В) Создаем Source Node конкретно для этого эффекта ---
    
    const effectSourceNode = createSourceNode(
      entityNodeId,
      effectTriggerEventName,
      effectSourceId,
    );
    builder.addNode(effectSourceNode);

    // --- Г) Строим логику применения эффекта к Reference Node пулов ---
    const operator = effect.operator ?? "+";

    const targetResult = createReferenceNode({
      entityNodeId,
      sourceId: effectSourceId, // ВАЖНО: используем source конкретного эффекта
      operator: operator as "+" | "-",
      stateScope: effect.targetStateScope ?? "self",
      stateId: effect.targetStateId,
      stateName: effect.targetStateName,
      expectedAbstractionName: event.targetAbstractionName,
      stateNodes,
      stateIdMap: stateIdMap ?? {},
    });

    if (!targetResult) {
      return; // Цель не найдена, пропускаем этот эффект
    }

    const {
      referenceNode: targetReferenceNode,
      pendingReference: targetPendingReference,
    } = targetResult;

    builder.addNode(targetReferenceNode);

    if (targetPendingReference) {
      builder.addPendingReference(targetPendingReference);
    }

    builder.addEdge(
      createEdge({
        source: effectSourceId, // ВАЖНО: используем source конкретного эффекта
        target: targetReferenceNode.id,
        edgeBlock: operator === "+" ? "resource" : "trigger",
        operator,
      })
    );

    let valueResult = null;
    if (effect.valueMode === "state") {
      console.log("Creating value reference node for effect:", { effect });
      valueResult = createReferenceNode({
        entityNodeId,
        sourceId: effectSourceId, // ВАЖНО: используем source конкретного эффекта
        operator: operator as "+" | "-",
        stateScope: effect.valueStateScope ?? "self",
        stateId: effect.valueStateId,
        stateName: effect.valueStateName,
        expectedAbstractionName: event.targetAbstractionName,
        stateNodes,
        stateIdMap: stateIdMap ?? {},
      });
    }

    const strategy = operatorStrategies[operator as "+" | "-"];

    strategy({
      effect,
      entityNodeId,
      sourceNode: effectSourceNode, // ВАЖНО: передаем source конкретного эффекта для модификаторов
      sourceId: effectSourceId,
      targetReferenceNode,
      valueResult,
      builder,
    });
  });
};

