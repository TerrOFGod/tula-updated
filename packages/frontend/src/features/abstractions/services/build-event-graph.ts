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
import { createSpawnerNode } from "../factories/node-factories";
import { EntityAbstraction } from "../types";


interface BuildEventGraphParams {
  event: AbstractEvent;
  entityNodeId: string;
  stateNodes: any[];
  stateIdMap: Record<string, string>;
  builder: GraphInstantiationBuilder;
  abstractions?: EntityAbstraction[];
  currentAbstractionName?: string;
}

/**
 * Определяет имя абстракции-владельца состояния.
 * Порядок поиска:
 * 1. Если scope === "board" → "Board"
 * 2. Если scope === "target" → event.targetAbstractionName
 * 3. Если scope === "self" и состояние найдено среди локальных → undefined (обрабатывается как self)
 * 4. Fallback: ищем по всем абстракциям, кто владеет состоянием с данным id или именем
 */
function resolveExpectedAbstraction(
  stateScope: string,
  stateId: string | undefined,
  stateName: string | undefined,
  eventTargetAbstractionName: string | undefined,
  stateNodes: any[],
  abstractions: EntityAbstraction[],
  currentAbstractionName?: string,
): string | undefined {
  if (stateScope === "board") return "Board";
  if (stateScope === "target") {
    // If the event explicitly specifies a target abstraction, use it; otherwise fall back to lookup
    return eventTargetAbstractionName ?? undefined;
  }

  // scope === "self": check if the state actually belongs to the current abstraction
  const cleanName = stateName?.replace(/^Self\./, '');
  const foundLocally = stateNodes.some(
    (n) => n.data.name === cleanName || n.data.abstractStateId === stateId
  );
  if (foundLocally) return currentAbstractionName; // genuinely local

  // State not found locally — find which abstraction owns it by id or name
  for (const abs of abstractions) {
    const match = abs.states.some(
      (s) => s.id === stateId || s.name === stateId || s.name === cleanName
    );
    if (match) return abs.name;
  }

  // Last resort: use event target if set
  return eventTargetAbstractionName;
}

export const buildEventGraph = ({
  event,
  entityNodeId,
  stateNodes,
  stateIdMap,
  builder,
  abstractions = [],
  currentAbstractionName,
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

  // Helper to find state name by id
  const getStateName = (id?: string) => {
    if (!id) return undefined;
    for (const a of abstractions ?? []) {
      const s = a.states.find(st => st.id === id);
      if (s) return s.name;
    }
    return undefined;
  };

  // 3. Обработка условия события (Requires)
  let conditionalProps = {};
  if (event.condition) {
    let conditionStr = "";
    const leftParamId = nanoid();
    const leftParamName = `param_cond_${event.condition.stateId || "left"}`;
    
    if (event.condition.stateId) {
      let condLeftTargetPoolId = event.condition.stateId;
      if (event.condition.entityScope === 'self' && stateIdMap[event.condition.stateId]) {
        condLeftTargetPoolId = stateIdMap[event.condition.stateId];
      } else {
        // Create a reference node for external scope (or fallback)
        const condLeftRef = createReferenceNode({
          entityNodeId: eventNodeId,
          sourceId: mainSourceId,
          operator: '+',
          stateScope: event.condition.entityScope ?? 'target',
          stateId: event.condition.stateId,
          stateName: getStateName(event.condition.stateId),
          expectedAbstractionName: resolveExpectedAbstraction(
            event.condition.entityScope ?? 'target',
            event.condition.stateId,
            undefined,
            event.targetAbstractionName,
            stateNodes,
            abstractions ?? [],
            currentAbstractionName
          ),
          stateNodes,
          stateIdMap: stateIdMap ?? {}
        });
        if (condLeftRef) {
          builder.addNode(condLeftRef.referenceNode);
          if (condLeftRef.pendingReference) builder.addPendingReference(condLeftRef.pendingReference);
          condLeftTargetPoolId = condLeftRef.referenceNode.id;
        }
      }

      builder.addParameter({
        id: leftParamId,
        name: leftParamName,
        scope: "local",
        nodeId: entityNodeId,
        type: "bound",
        targetPoolId: condLeftTargetPoolId,
      });
    }

    if (event.condition.valueMode === "literal") {
      conditionStr = `${leftParamName} ${event.condition.operator} ${event.condition.literalValue}`;
    } else if (event.condition.valueMode === "state" && event.condition.valueStateId) {
      const rightParamId = nanoid();
      const rightParamName = `param_cond_val_${event.condition.valueStateId}`;

      let condRightTargetPoolId = event.condition.valueStateId;
      if (event.condition.valueStateScope === 'self' && stateIdMap[event.condition.valueStateId]) {
        condRightTargetPoolId = stateIdMap[event.condition.valueStateId];
      } else {
        const condRightRef = createReferenceNode({
          entityNodeId: eventNodeId,
          sourceId: mainSourceId,
          operator: '+',
          stateScope: event.condition.valueStateScope ?? 'target',
          stateId: event.condition.valueStateId,
          stateName: getStateName(event.condition.valueStateId),
          expectedAbstractionName: resolveExpectedAbstraction(
            event.condition.valueStateScope ?? 'target',
            event.condition.valueStateId,
            undefined,
            event.targetAbstractionName,
            stateNodes,
            abstractions ?? [],
            currentAbstractionName
          ),
          stateNodes,
          stateIdMap: stateIdMap ?? {}
        });
        if (condRightRef) {
          builder.addNode(condRightRef.referenceNode);
          if (condRightRef.pendingReference) builder.addPendingReference(condRightRef.pendingReference);
          condRightTargetPoolId = condRightRef.referenceNode.id;
        }
      }

      builder.addParameter({
        id: rightParamId,
        name: rightParamName,
        scope: "local",
        nodeId: entityNodeId, 
        type: "bound",
        targetPoolId: condRightTargetPoolId,
      });
      conditionStr = `${leftParamName} ${event.condition.operator} ${rightParamName}`;
    }

    conditionalProps = {
      edgeSubtype: EdgeSubtype.Conditional,
      conditionMode: "custom",
      conditionValue: conditionStr,
    };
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
        ...conditionalProps
      })
    );
    currentTriggerSourceId = probGateId;
    conditionalProps = {}; // Condition applied
  }

  // 5. Обработка каждого эффекта
  event.effects.forEach((effect, index) => {
    let operator = effect.operator || "+";
    let isSpawn = operator === "add" || operator === "spawn";
    
    // Fallback: If operator is '+' but the target state is a List, it should be treated as a spawn
    if (operator === "+" && effect.targetStateScope === "self") {
      const cleanStateName = effect.targetStateName?.replace(/^Self\./, '');
      const stateNode = stateNodes.find(n => n.data.name === cleanStateName);
      if (stateNode?.data?.listType || stateNode?.data?.type === "list") {
        isSpawn = true;
      }
    }

    // For spawn effects, we still create an Effect Source Node for generality
    const effectSourceId = nanoid();
    const triggerNodeId = nanoid();
    const triggerNodeName = effect.targetStateName 
      ? `Trigger: ${effect.targetStateName} ${operator}` 
      : `Trigger: Effect ${index}`;

    // A. Создаем Trigger Node
    const triggerNode = createTriggerNode(
      eventNodeId,
      triggerNodeName,
      effectSourceId, // Always point to Effect Source Node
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
        ...conditionalProps
      })
    );
    
    if (Object.keys(conditionalProps).length > 0) {
      conditionalProps = {}; // Clear so it's not applied to subsequent effects
    }

    // Fallback logic moved up

    // C. Создаем Effect Source Node (для общности - у каждого эффекта есть свой Source)
    const effectSourceNode = createSourceNode(eventNodeId, `Effect ${index + 1} Source`, effectSourceId, "deterministic");
    builder.addNode(effectSourceNode);

    // D. Создаем Reference Node для целевого пула (Target)
    const targetResult = createReferenceNode({
      entityNodeId: eventNodeId,
      sourceId: effectSourceId,
      operator: operator as "+" | "-",
      stateScope: effect.targetStateScope ?? "self",
      stateId: effect.targetStateId,
      stateName: effect.targetStateName,
      expectedAbstractionName: resolveExpectedAbstraction(
        effect.targetStateScope ?? "self",
        effect.targetStateId,
        effect.targetStateName,
        event.targetAbstractionName,
        stateNodes,
        abstractions ?? [],
        currentAbstractionName,
      ),
      stateNodes,
      stateIdMap: stateIdMap ?? {},
    });

    if (!targetResult) {
      console.warn(`Skipping effect ${index} due to null targetResult for scope ${effect.targetStateScope}`, effect);
      return;
    }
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
          expectedAbstractionName: effect.valueStateScope === "board" ? "Board" : event.targetAbstractionName,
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

    // F. Построение цепочки эффекта
    if (operator === "-" || operator === "+") {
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
    } else if (isSpawn) {
      // Для add/spawn генерируем узел Spawner
      const spawnerId = nanoid();
      const spawnerNode = createSpawnerNode(eventNodeId, "Spawner", spawnerId);
      builder.addNode(spawnerNode);

      // Trigger Edge: Effect Source -> Spawner
      builder.addEdge(
        createEdge({
          source: effectSourceId,
          target: spawnerId,
          edgeBlock: EdgeBlock.Trigger,
        })
      );

      // Resource Edge: Value -> Spawner (если передаем ID абстракции из пула Hand)
      if (resourceEdgeProps.value) {
        const paramName = resourceEdgeProps.value;
        const boundParam = builder.getParameters().find((p): p is BoundParameter => p.name === paramName && p.type === "bound");
        if (boundParam && boundParam.targetPoolId) {
          builder.addEdge(
            createEdge({
              source: boundParam.targetPoolId,
              target: spawnerId, // Resource edge goes to Spawner
              edgeBlock: EdgeBlock.Resource,
              value: 1
            })
          );
        }
      }

      // Spawner -> Board (Target)
      builder.addEdge(
        createEdge({
          source: spawnerId, // Spawner produces the resource
          target: targetResult.referenceNode.id,
          edgeBlock: EdgeBlock.Resource,
          value: 1
        })
      );
    }
  });
};
