import React from "react";
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Input } from '@/shared/ui/input';
import { AbstractEventCondition, EntityAbstraction, AbstractState } from "../types";
import { Scope, BooleanOperator, ValueMode } from '@tula/shared-types';

const NONE_VALUE = "__none__";

interface EventConditionEditorProps {
  condition?: AbstractEventCondition;
  abstractions: EntityAbstraction[];
  currentStates: AbstractState[];
  currentAbstractionName?: string;
  effectiveTargetAbstraction?: string;
  onChange: (condition: AbstractEventCondition | undefined) => void;
  getStatesForAbstraction: (
    abstractionName?: string,
    scope?: Scope | undefined
  ) => { value: string; name: string; label: string }[];
}

export const EventConditionEditor: React.FC<EventConditionEditorProps> = ({
  condition,
  abstractions,
  currentStates,
  currentAbstractionName,
  effectiveTargetAbstraction,
  onChange,
  getStatesForAbstraction,
}) => {
  const updateCondition = (updates: Partial<AbstractEventCondition>) => {
    const newCondition: AbstractEventCondition = {
      ...condition,
      entityScope: condition?.entityScope ?? Scope.Self,
      operator: condition?.operator ?? BooleanOperator.MoreOrEqual,
      valueMode: condition?.valueMode ?? ValueMode.Literal,
      ...updates,
    };
    onChange(newCondition);
  };

  return (
    <div className="border rounded-lg p-3 space-y-3 bg-muted/20">
      <div className="flex items-center justify-between">
        <Label className="font-semibold">Условие (опционально)</Label>
        <input
          type="checkbox"
          checked={!!condition}
          onChange={(e) => {
            if (e.target.checked) {
              onChange({
                entityScope: Scope.Self,
                operator: BooleanOperator.MoreOrEqual,
                valueMode: ValueMode.Literal,
                literalValue: 0,
              });
            } else {
              onChange(undefined);
            }
          }}
        />
      </div>

      {condition && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Область проверки</Label>
              <Select
                value={condition.entityScope ?? Scope.Self}
                onValueChange={(val: Scope) =>
                  updateCondition({ entityScope: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {Object.values(Scope).map((scope) => (
                    <SelectItem
                      key={"condition-entity-" + scope}
                      value={scope}
                    >
                      {scope}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Состояние для проверки</Label>
              <Select
                value={condition.stateId ?? NONE_VALUE}
                onValueChange={(val) =>
                  updateCondition({
                    stateId: val === NONE_VALUE ? undefined : val,
                  })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите состояние" />
                </SelectTrigger>
                <SelectContent className="w-full">
                  <SelectItem value={NONE_VALUE}>
                    — Не выбрано —
                  </SelectItem>
                  {getStatesForAbstraction(
                    condition.entityScope === "board"
                      ? "Board"
                      : condition.entityScope === "target"
                        ? (effectiveTargetAbstraction ??
                            currentAbstractionName)
                        : currentAbstractionName,
                    condition.entityScope,
                  ).map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Оператор</Label>
              <Select
                value={
                  condition.operator ?? BooleanOperator.MoreOrEqual
                }
                onValueChange={(val: BooleanOperator) =>
                  updateCondition({ operator: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {Object.values(BooleanOperator).map((op) => (
                    <SelectItem key={op} value={op}>
                      {op}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Значение из</Label>
              <Select
                value={condition.valueMode ?? ValueMode.Literal}
                onValueChange={(val: ValueMode) =>
                  updateCondition({ valueMode: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {Object.values(ValueMode).map((mode) => (
                    <SelectItem
                      key={"condition-value-" + mode}
                      value={mode}
                    >
                      {mode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {condition.valueMode === ValueMode.Literal ? (
            <div>
              <Label className="text-xs">Значение</Label>
              <Input
                type="number"
                value={condition.literalValue ?? 0}
                onChange={(e) =>
                  updateCondition({
                    literalValue: Number(e.target.value),
                  })
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Область значения</Label>
                <Select
                  value={condition.valueStateScope ?? Scope.Self}
                  onValueChange={(val: Scope) =>
                    updateCondition({ valueStateScope: val })
                  }
                >
                  <SelectTrigger className="w-full px-1 py-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    {Object.values(Scope).map((scope) => (
                      <SelectItem
                        key={"condition-value-" + scope}
                        value={scope}
                      >
                        {scope === Scope.Self ? "Self" : scope === Scope.Target ? "Target" : "Board"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Состояние значения</Label>
                <Select
                  value={condition.valueStateId ?? NONE_VALUE}
                  onValueChange={(val) =>
                    updateCondition({
                      valueStateId: val === NONE_VALUE ? undefined : val,
                    })
                  }
                >
                  <SelectTrigger className="w-full px-1 py-1">
                    <SelectValue placeholder="Выберите состояние" />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectItem value={NONE_VALUE}>
                      — Не выбрано —
                    </SelectItem>
                    {getStatesForAbstraction(
                      condition.valueStateScope === "board"
                        ? "Board"
                        : condition.valueStateScope === "target"
                          ? (effectiveTargetAbstraction ??
                              currentAbstractionName)
                          : currentAbstractionName,
                      condition.valueStateScope || Scope.Self,
                    ).map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

