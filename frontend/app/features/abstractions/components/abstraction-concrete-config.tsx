// app/features/abstractions/components/abstraction-concrete-config.tsx
import React, { useCallback, useMemo, useState } from "react";
import { useStore } from "@/app/store/store";
import { Node } from "@xyflow/react";
import { BaseNodeData } from "../../nodes/model/node.types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface PendingEventReference {
  sourceId: string;
  referenceNodeId: string;
  operator: '+' | '-';
  expectedAbstractionName: string;
  expectedStateName: string;
}

interface AbstractionConcreteConfigProps {
  entityNode: Node;
  onClose: () => void;
}

export const AbstractionConcreteConfig: React.FC<AbstractionConcreteConfigProps> = ({
  entityNode,
  onClose,
}) => {
  const { updateNodeData, abstractions, nodes, addEdge } = useStore();
  const templateId = entityNode.data?.templateId as string | undefined;
  const abstraction = templateId ? abstractions.find((a) => a.id === templateId) : undefined;

  const allNodes = nodes;
  const siblingEntities = useMemo(() => {
    return allNodes.filter(
      (n) => n.type === "entityNode" && n.data?.templateId === templateId && n.id !== entityNode.id
    );
  }, [allNodes, templateId, entityNode.id]);

  const children = useMemo(() => {
    return allNodes.filter((n) => n.parentId === entityNode.id);
  }, [allNodes, entityNode.id]);

  const pendingRefs = (entityNode.data?.pendingEventReferences as PendingEventReference[]) || [];

  // Храним для каждого pending только выбранный entityId
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);

  const bindPendingEvent = useCallback(async (
    pending: PendingEventReference,
    targetEntityId: string,
    targetStateId: string
  ) => {
    const { sourceId, referenceNodeId, expectedStateName } = pending;

    const refNode = children.find(c => c.id === referenceNodeId);
    const targetEntityNode = allNodes.find(n => n.id === targetEntityId);
    const stateNode = allNodes.find(n => n.id === targetStateId);
    if (!refNode) return;

    updateNodeData(referenceNodeId, {
      targetNodeId: targetStateId,
      targetNodeName: `ref_${(targetEntityNode?.data as BaseNodeData)?.name || ""}.${expectedStateName}`,
      label: `${(stateNode?.data as BaseNodeData)?.label || ""}`,
      pending: false,
    });

    const updatedPending = pendingRefs.filter(p => p.referenceNodeId !== referenceNodeId);
    updateNodeData(entityNode.id, { pendingEventReferences: updatedPending });

    const concreteBindings = (entityNode.data?.concreteBindings as { events?: Record<string, { targetEntityId: string; targetStateId: string }> } | undefined) || { events: {} };
    updateNodeData(entityNode.id, {
      concreteBindings: {
        ...concreteBindings,
        events: {
          ...concreteBindings.events,
          [sourceId]: { targetEntityId, targetStateId }
        }
      }
    });
  }, [children, pendingRefs, updateNodeData, addEdge, entityNode.id]);

  if (!abstraction) return null;

  const eventsToRender = abstraction.events.map(abstractEvent => {
    const effect = abstractEvent.effects[0];
    const expectedAbstractionName = abstractEvent.targetAbstractionName;
    const isTargetScope = effect?.targetStateScope === 'target';
    const pending = isTargetScope ? pendingRefs.filter(p => p.expectedAbstractionName === expectedAbstractionName && (p.expectedStateName === effect.targetStateName || p.expectedStateName === effect.valueStateName)) : null;
    return {
      abstractEvent,
      effect,
      isTargetScope,
      expectedAbstractionName,
      pending,
    };
  });

  const selfDisplayName = entityNode.data?.name as string || "Self";

  return (
    <Sheet open={true} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" style={{ maxWidth: "40rem", width: "40rem" }} className="flex flex-col p-0">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>Конкретная настройка: {entityNode.data?.name as string}</SheetTitle>
          <SheetDescription>
            Укажите начальные значения и привязки для экземпляра абстракции.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="states" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mx-6 w-fit">
            <TabsTrigger value="states">Состояния</TabsTrigger>
            <TabsTrigger value="events">События</TabsTrigger>
          </TabsList>
          <ScrollArea className="flex-1 px-6">
            {/* Вкладка состояний – без изменений */}
            <TabsContent value="states" className="mt-4 space-y-4">
              {children.filter((n) => n.type === "poolNode").map((pool) => {
                const abstractState = abstraction.states.find(s => s.id === (pool.data as BaseNodeData)?.abstractStateId);
                if (!abstractState) return null;
                return (
                  <div key={pool.id} className="border rounded-lg p-4 space-y-3">
                    <div className="font-medium">{abstractState.name}</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Начальное значение</Label>
                        <Input
                          type="number"
                          value={(pool.data as BaseNodeData)?.initialValue as number ?? 0}
                          onChange={(e) => updateNodeData(pool.id, { initialValue: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <Label>Отправлять (sendAmount)</Label>
                        <Input
                          type="number"
                          value={(pool.data as BaseNodeData)?.sendAmount as number ?? 0}
                          onChange={(e) => updateNodeData(pool.id, { sendAmount: e.target.value ? Number(e.target.value) : undefined })}
                        />
                      </div>
                      {abstractState.type === "list" && (
                        <div className="col-span-2">
                          <Label>Привязать к конкретной сущности (цель для списка)</Label>
                          <Select
                            value={(pool.data as BaseNodeData)?.concreteTargetPoolId as string ?? ""}
                            onValueChange={(val) => updateNodeData(pool.id, { concreteTargetPoolId: val })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Выберите экземпляр" />
                            </SelectTrigger>
                            <SelectContent>
                              {siblingEntities.map((ent) => (
                                <SelectItem key={ent.id} value={ent.id}>
                                  {ent.data?.name as string}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </TabsContent>

            {/* Вкладка событий – упрощённая привязка */}
            <TabsContent value="events" className="mt-4 space-y-4">
              {eventsToRender.map(({ abstractEvent, effect, isTargetScope, expectedAbstractionName, pending }) => {
                if (!effect) return null;

                if (isTargetScope && pending) {
                  const targetEntityOptions = siblingEntities.filter(e => 
                    e.data?.templateId && 
                    abstractions.find(a => a.id === e.data.templateId)?.name === expectedAbstractionName
                  );

                  // Автоматический поиск состояния при выборе сущности
                  const handleEntitySelect = (entityId: string) => {
                    console.log("Selected entity for pending event effect:", { entityId});
                    const targetEntity = allNodes.find(n => n.id === entityId);
                    console.log("Target entity for pending event effect:", { targetEntity });
                    if (targetEntity && targetEntity.type === "entityNode") {
                      const states = allNodes.filter((n) => n.parentId === targetEntity.id && n.type === "poolNode");
                      const expectedNamesSet = new Set(pending.map(p => p.expectedStateName));
                      const statesNamesSet = new Set(
                        states.map(s => (s.data as BaseNodeData)?.name).filter(Boolean)
                      );

                      const missingExpectedNames = [...expectedNamesSet].filter(name => !statesNamesSet.has(name));
                      if (missingExpectedNames.length > 0) {
                        missingExpectedNames.forEach(name => 
                          console.warn(`State "${name}" not found in entity ${(targetEntity.data as BaseNodeData)?.name}`)
                        );
                        setSelectedEntity(entityId);
                      } else {
                        setSelectedEntity(entityId);
                      }
                    }
                  };

                  const handleBind = () => {
                    if (!selectedEntity) return;
                    const targetEntity = allNodes.find(n => n.id === selectedEntity);
                    if (!targetEntity) return;
                    const states = allNodes.filter((n) => n.parentId === targetEntity.id && n.type === "poolNode");
                    const expectedNames = new Set(pending.map(p => p.expectedStateName));
                    const matchingStates = states.filter(s => expectedNames.has((s.data as BaseNodeData)?.name as string));

                    const statesNamesSet = new Set(
                      states.map(s => (s.data as BaseNodeData)?.name).filter(Boolean)
                    );

                    const missingExpectedNames = [...expectedNames].filter(name => !statesNamesSet.has(name));
                    if (missingExpectedNames.length > 0) {
                      missingExpectedNames.forEach(name => 
                        console.warn(`Состояние "${name}" не найдено в выбранной сущности`)
                      );
                    } else {
                      pending.forEach(p => {
                        const match = matchingStates.find(s => (s.data as BaseNodeData)?.name === p.expectedStateName)
                        bindPendingEvent(p, selectedEntity, match?.id as string);
                      });
                    }
                  };

                  return (
                    <div key={abstractEvent.id} className="border rounded-lg p-4 space-y-3">
                      <div className="font-medium">{abstractEvent.name}</div>
                      {pending.map((p) => {
                        console.log("Pending reference for event effect:", { p });
                        return (
                        <div key={p.referenceNodeId} className="font-medium">(требует привязки к {p.expectedAbstractionName}.{p.expectedStateName})</div>
                      )})}
                      <div>
                        <Label>Целевая сущность ({expectedAbstractionName})</Label>
                        <Select
                          value={selectedEntity ?? ""}
                          onValueChange={handleEntitySelect}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Выберите сущность" />
                          </SelectTrigger>
                          <SelectContent>
                            {targetEntityOptions.map((ent) => (
                              <SelectItem key={ent.id} value={ent.id}>
                                {ent.data?.name as string}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {selectedEntity && (
                        <Button onClick={handleBind} variant="default">
                          Привязать и создать ребро
                        </Button>
                      )}
                    </div>
                  );
                } 
                else {
                  // Self-событие или уже привязанное
                  let targetDisplayName = selfDisplayName;
                  const refNode = children.find(c => c.type === "referenceNode" && (c.data as BaseNodeData)?.targetNodeId && ((c.data as BaseNodeData).name as string)?.startsWith('ref_'));
                  if (refNode && (refNode.data as BaseNodeData)?.targetNodeId) {
                    const poolNode = allNodes.find(n => n.id === (refNode.data as BaseNodeData).targetNodeId);
                    if (poolNode && (poolNode.data as BaseNodeData)?.parentEntityId) {
                      const parent = allNodes.find(n => n.id === (poolNode.data as BaseNodeData).parentEntityId);
                      targetDisplayName = (parent?.data as BaseNodeData)?.name as string || "Target";
                    }
                  }

                  return (
                    <div key={abstractEvent.id} className="border rounded-lg p-4 space-y-3">
                      <div className="font-medium">{abstractEvent.name}</div>
                      <div>Тип: {effect.operator === '+' ? 'Ресурсное (сплошное)' : 'Триггерное (пунктир)'}</div>
                      <div>Цель: {targetDisplayName}</div>
                      <div className="space-y-2">
                        <Label className="font-semibold">Эффекты</Label>
                        <div className="border rounded p-3 bg-muted/20">
                          <span className="text-sm font-mono">
                            {effect.targetStateName || effect.targetStateId} {effect.operator} {effect.valueMode === 'literal' ? effect.literalValue : '...'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
              })}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};