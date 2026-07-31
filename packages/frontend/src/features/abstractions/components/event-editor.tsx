import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/shared/ui/accordion';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Button } from '@/shared/ui/button';
import { Trash2, PlusCircle } from "lucide-react";
import {
  AbstractEvent,
  AbstractEventEffect,
  EntityAbstraction,
  AbstractEventCondition,
  AbstractState,
} from "../types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select';
import { nanoid } from "nanoid/non-secure";
import {
  AbstractStateType,
  Operator,
  Scope,
  ValueMode,
} from '@tula/shared-types';
import { EventConditionEditor } from "./event-condition-editor";
import { EventEffectItem } from "./event-effect-item";

const SELF_VALUE = "__self__";

interface EventEditorProps {
  event: AbstractEvent;
  abstractions: EntityAbstraction[];
  currentStates: AbstractState[];
  onChange: (updates: Partial<AbstractEvent>) => void;
  onRemove: () => void;
  currentAbstractionName?: string;
}

export const EventEditor: React.FC<EventEditorProps> = ({
  event,
  abstractions,
  currentStates,
  onChange,
  onRemove,
  currentAbstractionName,
}) => {
  const addEffect = () => {
    const newEffect: AbstractEventEffect = {
      id: nanoid(),
      targetStateScope: Scope.Self,
      operator: Operator.Plus,
      valueMode: ValueMode.Literal,
      literalValue: 0,
      probabilistic: false,
      probability: 0.5,
    };
    onChange({ effects: [...event.effects, newEffect] });
  };

  const updateEffect = (id: string, updates: Partial<AbstractEventEffect>) => {
    onChange({
      effects: event.effects.map((eff) =>
        eff.id === id ? { ...eff, ...updates } : eff,
      ),
    });
  };

  const removeEffect = (id: string) => {
    onChange({ effects: event.effects.filter((eff) => eff.id !== id) });
  };

  const updateCondition = (condition: AbstractEventCondition | undefined) => {
    onChange({ condition });
  };

  const getStatesForAbstraction = (
    abstractionName?: string,
    scope?: Scope | undefined,
  ) => {
    if (!abstractionName) return [];
    let statesList: AbstractState[] = [];
    if (abstractionName === currentAbstractionName) {
      statesList = currentStates;
    } else {
      const abs = abstractions.find((a) => a.name === abstractionName);
      statesList = abs?.states ?? [];
    }
    const prefix = scope === "self" ? "SELF" : "TARGET";
    return statesList.map((s) => ({
      value: s.id,
      name: s.name,
      label: `[${prefix}] ${s.name}`,
    }));
  };

  const getStateType = (
    abstractionName: string | undefined,
    stateName: string | undefined,
  ): AbstractStateType | null => {
    if (!stateName) return null;
    let targetAbstraction: EntityAbstraction | undefined;
    if (!abstractionName) {
      targetAbstraction = {
        id: "",
        name: currentAbstractionName || "",
        states: currentStates,
        events: [],
        description: "",
        createdAt: 0,
        updatedAt: 0,
      };
    } else {
      targetAbstraction = abstractions.find(
        (a) => a.name === abstractionName,
      );
    }
    const state = targetAbstraction?.states.find(
      (s) => s.name === stateName,
    );
    return state?.type ?? null;
  };

  const inferredTarget = React.useMemo(() => {
    const targetStateRefs: string[] = []; // Can be ID or Name
    if (event.condition?.entityScope === Scope.Target) {
      if (event.condition.stateId) targetStateRefs.push(event.condition.stateId);
      // fallback if the parser only put it in a name field
      else if ((event.condition as any).stateName) targetStateRefs.push((event.condition as any).stateName);
    }
    if (event.condition?.valueMode === ValueMode.State && event.condition.valueStateScope === Scope.Target) {
      if (event.condition.valueStateId) targetStateRefs.push(event.condition.valueStateId);
    }
    event.effects.forEach(eff => {
      if (eff.targetStateScope === Scope.Target) {
        if (eff.targetStateId) targetStateRefs.push(eff.targetStateId);
        else if (eff.targetStateName) targetStateRefs.push(eff.targetStateName);
      }
      if (eff.valueMode === ValueMode.State && eff.valueStateScope === Scope.Target) {
        if (eff.valueStateId) targetStateRefs.push(eff.valueStateId);
        else if (eff.valueStateName) targetStateRefs.push(eff.valueStateName);
      }
    });
    
    if (targetStateRefs.length === 0) return null;
    const counts: Record<string, number> = {};
    for (const stateRef of targetStateRefs) {
      for (const abs of abstractions) {
        if (abs.states.some(s => s.id === stateRef || s.name === stateRef)) {
          counts[abs.name] = (counts[abs.name] || 0) + 1;
        }
      }
    }
    let maxAbs = null;
    let maxCount = 0;
    for (const [absName, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count;
        maxAbs = absName;
      }
    }
    return maxAbs;
  }, [event, abstractions]);

  const targetAbstractionValue = event.targetAbstractionName ?? inferredTarget ?? SELF_VALUE;
  const effectiveTargetAbstraction = targetAbstractionValue === SELF_VALUE ? undefined : targetAbstractionValue;

  React.useEffect(() => {
    if (inferredTarget && !event.targetAbstractionName && event.targetAbstractionName !== inferredTarget) {
      onChange({ targetAbstractionName: inferredTarget });
    }
  }, [inferredTarget, event.targetAbstractionName, onChange]);

  const eventTitle = event.name?.trim() ? event.name : "Новое событие";

  return (
    <Accordion type="single" collapsible className="border rounded-lg">
      <AccordionItem value={event.id} className="border-0">
        <div className="flex items-center pr-2 justify-between">
          <AccordionTrigger className="flex-1 px-4 py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{eventTitle}</span>
              {event.effects.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  ({event.effects.length} эф.)
                </span>
              )}
            </div>
          </AccordionTrigger>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={onRemove}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <AccordionContent className="px-4 pb-4 pt-0 space-y-4">
          {/* Название события */}
          <div>
            <Label>Название события</Label>
            <Input
              value={event.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="например, Attack, Heal"
            />
          </div>

          {/* Глобальная целевая абстракция */}
          <div className="border rounded-lg p-3 space-y-3 bg-muted/10">
            <Label className="font-semibold">Целевая абстракция</Label>
            <Select
              value={targetAbstractionValue}
              onValueChange={(val) =>
                onChange({
                  targetAbstractionName: val === SELF_VALUE ? undefined : val,
                })
              }
            >
              <SelectTrigger className="w-full px-1 py-1">
                <SelectValue placeholder="Выберите абстракцию" />
              </SelectTrigger>
              <SelectContent className="w-full">
                <SelectItem value={SELF_VALUE}>
                  (Своя сущность - Self)
                </SelectItem>
                {abstractions.map((a) => (
                  <SelectItem key={a.id} value={a.name}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Если выбрана абстракция, событие будет влиять на экземпляр этой
              абстракции. Если не выбрано — событие влияет на свою сущность
              (Self).
            </p>
          </div>

          {/* Триггер другого события */}
          <div className="border rounded-lg p-3 space-y-3 bg-muted/10">
            <div className="flex items-center justify-between">
              <Label className="font-semibold">Вызвать другое событие</Label>
              <input
                type="checkbox"
                checked={event.hasTrigger === true}
                onChange={(e) => {
                  if (e.target.checked) {
                    onChange({
                      hasTrigger: true,
                      triggerEventScope: Scope.Self,
                      triggerEventName: undefined,
                    });
                  } else {
                    onChange({
                      hasTrigger: false,
                      triggerEventScope: undefined,
                      triggerEventName: undefined,
                    });
                  }
                }}
              />
            </div>

            {event.hasTrigger && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Область</Label>
                    <Select
                      value={event.triggerEventScope ?? Scope.Self}
                      onValueChange={(val: Scope) => onChange({ triggerEventScope: val })}
                    >
                      <SelectTrigger className="w-full px-1 py-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(Scope).map((scope) => (
                          <SelectItem key={scope} value={scope}>
                            {scope === Scope.Self ? "Self" : scope === Scope.Target ? "Target" : "Board"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Событие</Label>
                    <Select
                      value={event.triggerEventName ?? ""}
                      onValueChange={(val) => onChange({ triggerEventName: val || undefined })}
                    >
                      <SelectTrigger className="w-full px-1 py-1">
                        <SelectValue placeholder="Выберите событие" />
                      </SelectTrigger>
                      <SelectContent>
                        {(event.triggerEventScope === Scope.Self || !event.triggerEventScope) && (
                          (currentAbstractionName ? abstractions.find(a => a.name === currentAbstractionName)?.events ?? [] : [])
                            .filter(ev => ev.id !== event.id)
                            .map(ev => (
                              <SelectItem key={ev.id} value={ev.name}>{ev.name}</SelectItem>
                            ))
                        )}
                        {event.triggerEventScope === Scope.Target && effectiveTargetAbstraction && (
                          abstractions.find(a => a.name === effectiveTargetAbstraction)?.events.map(ev => (
                            <SelectItem key={ev.id} value={ev.name}>{ev.name}</SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Условие (опционально) */}
          <EventConditionEditor
            condition={event.condition}
            abstractions={abstractions}
            currentStates={currentStates}
            currentAbstractionName={currentAbstractionName}
            effectiveTargetAbstraction={effectiveTargetAbstraction}
            onChange={updateCondition}
            getStatesForAbstraction={getStatesForAbstraction}
          />

          {/* Эффекты */}
          <div>
            <Label>Эффекты</Label>
            <div className="space-y-3 mt-2">
              {event.effects.map((eff) => (
                <EventEffectItem
                  key={eff.id}
                  effect={eff}
                  abstractions={abstractions}
                  currentStates={currentStates}
                  currentAbstractionName={currentAbstractionName}
                  effectiveTargetAbstraction={effectiveTargetAbstraction}
                  updateEffect={updateEffect}
                  removeEffect={removeEffect}
                  getStatesForAbstraction={getStatesForAbstraction}
                  getStateType={getStateType}
                />
              ))}
              <Button variant="outline" size="sm" onClick={addEffect}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Добавить эффект
              </Button>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
