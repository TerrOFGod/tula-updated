// app/features/abstractions/components/abstraction-concrete-config.tsx
import React, { useCallback, useMemo, useState } from "react";
import { useStore } from "@/state/store/store";
import { Node } from "@xyflow/react";
import { BaseNodeData } from "@/entities/node/nodes/model/node.types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/shared/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Label } from '@/shared/ui/label';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';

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
  const updateNodeData = useStore((s) => s.updateNodeData);
  const abstractions = useStore((s) => s.abstractions);
  const nodes = useStore((s) => s.nodes);
  const addEdge = useStore((s) => s.addEdge);
  const templateId = entityNode.data?.templateId as string | undefined;
  const nodeById = useMemo(() => {
    const map = new Map<string, Node>();
    for (let i = 0; i < nodes.length; i++) map.set(nodes[i].id, nodes[i]);
    return map;
  }, [nodes]);

  const abstractionById = useMemo(() => {
    const map = new Map<string, (typeof abstractions)[number]>();
    for (let i = 0; i < abstractions.length; i++) map.set(abstractions[i].id, abstractions[i]);
    return map;
  }, [abstractions]);

  const abstraction = templateId ? abstractionById.get(templateId) : undefined;

  const stateById = useMemo(() => {
    const map = new Map<string, NonNullable<typeof abstraction>['states'][number]>();
    if (abstraction) {
      for (let i = 0; i < abstraction.states.length; i++) {
        map.set(abstraction.states[i].id, abstraction.states[i]);
      }
    }
    return map;
  }, [abstraction]);

  const otherEntities = useMemo(() => {
    return nodes.filter(
      (n) => n.type === "entityNode" && n.id !== entityNode.id
    );
  }, [nodes, entityNode.id]);

  const children = useMemo(() => {
    return nodes.filter((n) => n.parentId === entityNode.id);
  }, [nodes, entityNode.id]);

  const pendingRefs = (entityNode.data?.pendingEventReferences as PendingEventReference[]) || [];

  // Храним для каждого pending только выбранный entityId
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleInitialValueChange = (poolId: string, valStr: string) => {
    const val = Number(valStr);
    let errorMsg: string | null = null;
    if (!Number.isInteger(val)) {
      errorMsg = "Must be an integer";
    } else if (val < 0) {
      errorMsg = "Must be non-negative";
    }
    if (errorMsg) {
      setValidationErrors(prev => ({ ...prev, [`${poolId}-initial`]: errorMsg! }));
    } else {
      setValidationErrors(prev => {
        const next = { ...prev };
        delete next[`${poolId}-initial`];
        return next;
      });
    }
    updateNodeData(poolId, { initialValue: isNaN(val) ? 0 : val });
  };

  const handleSendAmountChange = (poolId: string, valStr: string) => {
    if (!valStr.trim()) {
      setValidationErrors(prev => {
        const next = { ...prev };
        delete next[`${poolId}-send`];
        return next;
      });
      updateNodeData(poolId, { sendAmount: undefined });
      return;
    }
    const val = Number(valStr);
    let errorMsg: string | null = null;
    if (!Number.isInteger(val)) {
      errorMsg = "Must be an integer";
    } else if (val < 0) {
      errorMsg = "Must be non-negative";
    }
    if (errorMsg) {
      setValidationErrors(prev => ({ ...prev, [`${poolId}-send`]: errorMsg! }));
    } else {
      setValidationErrors(prev => {
        const next = { ...prev };
        delete next[`${poolId}-send`];
        return next;
      });
    }
    updateNodeData(poolId, { sendAmount: isNaN(val) ? undefined : val });
  };

  const allNodes = nodes;
  const updateNodesData = useStore((s) => s.updateNodesData);

  const bindPendingEvent = useCallback(async (
    pending: PendingEventReference,
    targetEntityId: string,
    targetStateId: string
  ) => {
    const { sourceId, referenceNodeId, expectedStateName } = pending;

    const refNode = nodeById.get(referenceNodeId);
    const targetEntityNode = nodeById.get(targetEntityId);
    const stateNode = nodeById.get(targetStateId);
    if (!refNode) {
      console.warn("Reference node not found", referenceNodeId);
      return;
    }

    const updatedPending = pendingRefs.filter(p => p.referenceNodeId !== referenceNodeId);
    const concreteBindings = (entityNode.data?.concreteBindings as { events?: Record<string, { targetEntityId: string; targetStateId: string }> } | undefined) || { events: {} };

    updateNodesData([
      {
        nodeId: referenceNodeId,
        newData: {
          targetNodeId: targetStateId,
          targetNodeName: `ref_${(targetEntityNode?.data as BaseNodeData)?.name || ""}.${expectedStateName}`,
          label: `${(stateNode?.data as BaseNodeData)?.label || ""}`,
          pending: false,
        },
      },
      {
        nodeId: entityNode.id,
        newData: {
          pendingEventReferences: updatedPending,
          concreteBindings: {
            ...concreteBindings,
            events: {
              ...concreteBindings.events,
              [sourceId]: { targetEntityId, targetStateId },
            },
          },
        },
      },
    ]);
  }, [nodeById, pendingRefs, updateNodesData, entityNode.id, entityNode.data]);

  if (!abstraction) return null;

  const eventsToRender = abstraction.events.map(abstractEvent => {
    const effect = abstractEvent.effects[0]; // Основной эффект для отображения
    const expectedAbstractionName = abstractEvent.targetAbstractionName;
    
    // Ищем целевые scopes во ВСЕХ эффектах события
    const isTargetScope = abstractEvent.effects.some(e => e.targetStateScope === 'target' || e.valueStateScope === 'target');
    
    // Собираем все ожидаемые имена состояний из ВСЕХ эффектов
    const expectedStateNames = new Set<string>();
    abstractEvent.effects.forEach(e => {
        if (e.targetStateScope === 'target' && e.targetStateName) expectedStateNames.add(e.targetStateName);
        if (e.valueStateScope === 'target' && e.valueStateName) expectedStateNames.add(e.valueStateName);
    });

    const pending = isTargetScope ? pendingRefs.filter(p => p.expectedAbstractionName === expectedAbstractionName && expectedStateNames.has(p.expectedStateName)) : null;
    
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
          <SheetTitle>Concrete configuration: {entityNode.data?.name as string}</SheetTitle>
          <SheetDescription>
            Specify initial values and bindings for the abstraction instance.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="states" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mx-6 w-fit">
            <TabsTrigger value="states">States</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
          </TabsList>
          <ScrollArea className="flex-1 px-6">
            {/* States tab */}
            <TabsContent value="states" className="mt-4 space-y-4">
              {children.filter((n) => n.type === "poolNode").map((pool) => {
                const abstractState = stateById.get((pool.data as BaseNodeData)?.abstractStateId as string);
                if (!abstractState) return null;
                return (
                  <div key={pool.id} className="border rounded-lg p-4 space-y-3">
                    <div className="font-medium">{abstractState.name}</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Initial Value</Label>
                        <Input
                          type="number"
                          value={(pool.data as BaseNodeData)?.initialValue as number ?? 0}
                          onChange={(e) => handleInitialValueChange(pool.id, e.target.value)}
                          className={validationErrors[`${pool.id}-initial`] ? "border-red-500" : ""}
                        />
                        {validationErrors[`${pool.id}-initial`] && (
                          <div className="text-xs text-red-500 mt-1 font-semibold">{validationErrors[`${pool.id}-initial`]}</div>
                        )}
                      </div>
                      <div>
                        <Label>Send Amount</Label>
                        <Input
                          type="number"
                          value={(pool.data as BaseNodeData)?.sendAmount as number ?? 0}
                          onChange={(e) => handleSendAmountChange(pool.id, e.target.value)}
                          className={validationErrors[`${pool.id}-send`] ? "border-red-500" : ""}
                        />
                        {validationErrors[`${pool.id}-send`] && (
                          <div className="text-xs text-red-500 mt-1 font-semibold">{validationErrors[`${pool.id}-send`]}</div>
                        )}
                      </div>
                      {abstractState.type === "list" && (
                        <div className="col-span-2">
                          <Label>Bind to concrete entity (target for list)</Label>
                          <Select
                            value={(pool.data as BaseNodeData)?.concreteTargetPoolId as string ?? ""}
                            onValueChange={(val) => updateNodeData(pool.id, { concreteTargetPoolId: val })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select instance" />
                            </SelectTrigger>
                            <SelectContent>
                              {otherEntities.map((ent) => (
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
                  const targetEntityOptions = otherEntities.filter(e =>
                    e.data?.templateId &&
                    abstractionById.get(e.data.templateId as string)?.name === expectedAbstractionName
                  );

                  const handleEntitySelect = (entityId: string) => {
                    const targetEntity = nodeById.get(entityId);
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
                      {pending.map((p) => (
                        <div key={p.referenceNodeId} className="font-medium">(требует привязки к {p.expectedAbstractionName}.{p.expectedStateName})</div>
                      ))}
                      <div>
                        <Label>Target Entity ({expectedAbstractionName})</Label>
                        <Select
                          value={selectedEntity ?? ""}
                          onValueChange={handleEntitySelect}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select entity" />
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
                          Bind and create edge
                        </Button>
                      )}
                    </div>
                  );
                } 
                else {
                  // Self-событие или уже привязанное
                  let targetDisplayName = selfDisplayName;
                  const eventNode = children.find(c => c.type === "eventNode" && c.data?.name === abstractEvent.name);
                  const refNode = allNodes.find(c => c.type === "referenceNode" && c.parentId === eventNode?.id && (c.data as BaseNodeData)?.targetNodeId && ((c.data as BaseNodeData).name as string)?.startsWith('ref_'));
                  const poolNode = refNode && (refNode.data as BaseNodeData)?.targetNodeId
                    ? nodeById.get(String((refNode.data as BaseNodeData).targetNodeId))
                    : undefined;
                  if (poolNode && (poolNode.data as BaseNodeData)?.parentEntityId) {
                    const parent = nodeById.get(String((poolNode.data as BaseNodeData).parentEntityId));
                    targetDisplayName = (parent?.data as BaseNodeData)?.name as string || "Target";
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