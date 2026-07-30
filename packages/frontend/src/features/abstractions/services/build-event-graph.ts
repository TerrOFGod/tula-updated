import { nanoid } from "nanoid/non-secure";
import { AbstractEvent } from "../types";
import { EdgeBlock, EdgeSubtype, Scope, BoundParameter, Operator } from "@tula/shared-types";
import { GraphInstantiationBuilder } from "./graph-instantiation-builder";
import {
  createSourceNode,
  createTriggerNode,
  createGateNode,
  createConsumerNode,
  createEventNode,
} from "../factories/node-factories";
import { createEdge } from "../factories/edge.factory";
import { createReferenceNode } from "../factories/reference-node.factory";

interface BuildEventGraphParams {
  event: AbstractEvent;
  entityNodeId: string;
  stateNodes: any[];
  stateIdMap: Record<string, string>;
  builder: GraphInstantiationBuilder;
}

export const buildEventGraph = ({
  event,
  entityNodeId,
  stateNodes,
  stateIdMap,
  builder,
}: BuildEventGraphParams) => {
  if (!event.effects || event.effects.length === 0 || !builder) {
    return;
  }

  // 1. Создаем Event Node (контейнер)
  const eventNodeId = nanoid();
  const eventNode = createEventNode(entityNodeId, event.name, eventNodeId);
  builder.addNode(eventNode);

  // 2. Создаем Главный Source (стартер события) внутри контейнера
  const mainSourceId = nanoid();
  const mainSourceNode = createSourceNode(eventNodeId, "Start", mainSourceId, "deterministic");
  builder.addNode(mainSourceNode);

  let currentTriggerSourceId = mainSourceId;

  // 3. Обработка условия события (Requires)
  if (event.condition) {
    const detGateId = nanoid();
    const detGate = createGateNode(eventNodeId, "Condition", "deterministic", detGateId);
    builder.addNode(detGate);
    
    let edgeProps: any = {
      conditionOperator: event.condition.operator,
    };

    if (event.condition.valueMode === "literal") {
      edgeProps.conditionValue = event.condition.literalValue;
    } else if (event.condition.valueMode === "state" && event.condition.valueStateId) {
      const paramId = nanoid();
      const param: BoundParameter = {
        id: paramId,
        name: `param_${event.condition.valueStateId}`,
        scope: "local",
        nodeId: entityNodeId, 
        type: "bound",
        targetPoolId: stateIdMap[event.condition.valueStateId] || event.condition.valueStateId,
      };
      builder.addParameter(param);
      edgeProps.conditionValue = param.name;
    }

    builder.addEdge(
      createEdge({
        source: currentTriggerSourceId,
        target: detGateId,
        edgeBlock: EdgeBlock.Trigger,
        edgeSubtype: EdgeSubtype.Conditional,
        ...edgeProps,
      })
    );
    currentTriggerSourceId = detGateId;
  }

  // 4. Если есть вероятностные эффекты, нужен Probabilistic Gate
  const hasProbabilistic = event.effects.some((e) => e.probabilistic);
  let probGateId: string | null = null;
  
  if (hasProbabilistic || event.effects.length > 1) {
    probGateId = nanoid();
    const probGate = createGateNode(
      eventNodeId,
      "Effects Split",
      hasProbabilistic ? "probabilistic" : "deterministic",
      probGateId
    );
    builder.addNode(probGate);

    builder.addEdge(
      createEdge({
        source: currentTriggerSourceId,
        target: probGateId,
        edgeBlock: EdgeBlock.Trigger,
        edgeSubtype: EdgeSubtype.Default,
      })
    );
    currentTriggerSourceId = probGateId;
  }

  // 5. Обработка каждого эффекта
  event.effects.forEach((effect, index) => {
    const operator = effect.operator ?? "+";
    const effectSourceId = nanoid();
    const triggerNodeId = nanoid();
    const triggerNodeName = effect.targetStateName 
      ? `Trigger: ${effect.targetStateName} ${operator}` 
      : `Trigger: Effect ${index}`;

    // A. Создаем Trigger Node
    const triggerNode = createTriggerNode(
      eventNodeId,
      triggerNodeName,
      effectSourceId,
      triggerNodeId
    );
    builder.addNode(triggerNode);

    // B. Проводим ребро от Gate/Main Source к Trigger Node
    builder.addEdge(
      createEdge({
        source: currentTriggerSourceId,
        target: triggerNodeId,
        edgeBlock: EdgeBlock.Trigger,
        edgeSubtype: effect.probabilistic ? EdgeSubtype.Probabilistic : EdgeSubtype.Default,
        probabilityValue: effect.probabilistic ? effect.probability : (hasProbabilistic ? 1 : undefined),
      })
    );

    // C. Создаем Effect Source Node
    const effectSourceNode = createSourceNode(eventNodeId, `Effect ${index} Source`, effectSourceId, "deterministic");
    builder.addNode(effectSourceNode);

    // D. Создаем Reference Node для целевого пула (Target)
    const targetResult = createReferenceNode({
      entityNodeId: eventNodeId,
      sourceId: effectSourceId,
      operator: operator as "+" | "-",
      stateScope: effect.targetStateScope ?? "self",
      stateId: effect.targetStateId,
      stateName: effect.targetStateName,
      expectedAbstractionName: event.targetAbstractionName,
      stateNodes,
      stateIdMap: stateIdMap ?? {},
    });

    if (!targetResult) return;
    builder.addNode(targetResult.referenceNode);
    if (targetResult.pendingReference) {
      builder.addPendingReference(targetResult.pendingReference);
    }

    // E. Подготовка параметров ресурсного ребра
    let resourceEdgeProps: any = {};
    if (effect.valueMode === "literal") {
      resourceEdgeProps.value = effect.literalValue?.toString();
    } else if (effect.valueMode === "state" && effect.valueStateId) {
      const paramId = nanoid();
      
      let valueTargetPoolId = effect.valueStateId;
      if (effect.valueStateScope === "self") {
        const cleanValueName = effect.valueStateName?.replace(/^Self\./, '');
        let corrId = effect.valueStateId;
        if (!corrId || !stateIdMap[corrId]) {
          corrId = stateNodes.find(n => n.data.name === cleanValueName)?.data?.abstractStateId;
        }
        if (corrId && stateIdMap[corrId]) {
          valueTargetPoolId = stateIdMap[corrId];
        }
      } else {
        // Для внешних пулов создадим Reference Node, чтобы параметр мог на него ссылаться
        const valueRefResult = createReferenceNode({
          entityNodeId: eventNodeId,
          sourceId: effectSourceId,
          operator: '+',
          stateScope: effect.valueStateScope ?? 'target',
          stateId: effect.valueStateId,
          stateName: effect.valueStateName,
          expectedAbstractionName: event.targetAbstractionName,
          stateNodes,
          stateIdMap: stateIdMap ?? {}
        });
        if (valueRefResult) {
          builder.addNode(valueRefResult.referenceNode);
          if (valueRefResult.pendingReference) builder.addPendingReference(valueRefResult.pendingReference);
          valueTargetPoolId = valueRefResult.referenceNode.id;
        }
      }

      const paramNameStr = effect.valueStateScope === "target" ? `Target_${effect.valueStateName}` : effect.valueStateName;
      
      const param: BoundParameter = {
        id: paramId,
        name: `param_${paramNameStr?.replace(/\./g, '_') || effect.valueStateId}`,
        scope: "local",
        nodeId: entityNodeId, 
        type: "bound",
        targetPoolId: valueTargetPoolId,
      };
      builder.addParameter(param);
      
      resourceEdgeProps.value = param.name; 
    }

    // F. Построение цепочки для += и -=
    if (operator === "-") {
      const actionNodeId = nanoid();
      const actionNode = createConsumerNode(eventNodeId, 1);
      actionNode.id = actionNodeId;
      builder.addNode(actionNode);

      // Trigger Edge от Effect Source к Reference Node
      builder.addEdge(
        createEdge({
          source: effectSourceId,
          target: targetResult.referenceNode.id,
          edgeBlock: EdgeBlock.Trigger,
        })
      );

      // Resource Edge от Reference Node к Consumer
      builder.addEdge(
        createEdge({
          source: targetResult.referenceNode.id,
          target: actionNodeId,
          edgeBlock: EdgeBlock.Resource,
          ...resourceEdgeProps,
        })
      );
    } else {
      // Для += : Effect Source -> Reference Node
      builder.addEdge(
        createEdge({
          source: effectSourceId,
          target: targetResult.referenceNode.id,
          edgeBlock: EdgeBlock.Resource,
          ...resourceEdgeProps,
        })
      );
    }
  });
};
