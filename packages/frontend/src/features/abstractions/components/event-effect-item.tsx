import React, { useMemo } from "react";
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Input } from '@/shared/ui/input';
import { Switch } from '@/shared/ui/switch';
import { Button } from '@/shared/ui/button';
import { Trash2 } from "lucide-react";
import { AbstractEventEffect, EntityAbstraction, AbstractState } from "../types";
import { Scope, ValueMode, Operator, AbstractStateType } from '@tula/shared-types';

const NONE_VALUE = "__none__";

interface EventEffectItemProps {
  effect: AbstractEventEffect;
  abstractions: EntityAbstraction[];
  currentStates: AbstractState[];
  currentAbstractionName?: string;
  effectiveTargetAbstraction?: string;
  updateEffect: (id: string, updates: Partial<AbstractEventEffect>) => void;
  removeEffect: (id: string) => void;
  getStatesForAbstraction: (
    abstractionName?: string,
    scope?: Scope | undefined
  ) => { value: string; name: string; label: string }[];
  getStateType: (
    abstractionName: string | undefined,
    stateName: string | undefined
  ) => AbstractStateType | null;
}

export const EventEffectItem: React.FC<EventEffectItemProps> = ({
  effect,
  abstractions,
  currentStates,
  currentAbstractionName,
  effectiveTargetAbstraction,
  updateEffect,
  removeEffect,
  getStatesForAbstraction,
  getStateType,
}) => {
  const statesForAbstraction = useMemo(() => {
    return getStatesForAbstraction(
      effect.targetStateScope === "board"
        ? "Board"
        : effect.targetStateScope === "target"
          ? effectiveTargetAbstraction ?? currentAbstractionName
          : currentAbstractionName,
      effect.targetStateScope
    );
  }, [
    effect.targetStateScope,
    effectiveTargetAbstraction,
    currentAbstractionName,
    getStatesForAbstraction,
  ]);

  const statesForValue = useMemo(() => {
    return getStatesForAbstraction(
      effect.valueStateScope === "board"
        ? "Board"
        : effect.valueStateScope === "target"
          ? effectiveTargetAbstraction ?? currentAbstractionName
          : currentAbstractionName,
      effect.valueStateScope
    );
  }, [
    effect.valueStateScope,
    effectiveTargetAbstraction,
    currentAbstractionName,
    getStatesForAbstraction,
  ]);

  const stateType = getStateType(
    effectiveTargetAbstraction,
    effect.targetStateName
  );

  return (
    <div className="border rounded-lg p-3 space-y-3 bg-muted/10">
      {/* Первый ряд: целевое состояние */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Область целевого состояния</Label>
          <Select
            value={effect.targetStateScope ?? Scope.Self}
            onValueChange={(val: Scope) =>
              updateEffect(effect.id, { targetStateScope: val })
            }
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Scope).map((scope) => (
                <SelectItem key={"target" + scope} value={scope}>
                  {scope === Scope.Self ? "Self" : scope === Scope.Target ? "Target" : "Board"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Целевое состояние</Label>
          <Select
            value={effect.targetStateName ?? NONE_VALUE}
            onValueChange={(val) => {
              const v = val === NONE_VALUE ? undefined : val;
              const selectedId = statesForAbstraction.find(
                (s) => s.name === v
              )?.value;
              console.log("Selected target state for effect:", {
                effId: effect.id,
                name: v,
                id: selectedId,
              });
              updateEffect(effect.id, {
                targetStateId: selectedId,
                targetStateName: v,
              });
            }}
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue placeholder="Выберите состояние" />
            </SelectTrigger>
            <SelectContent className="w-full">
              <SelectItem value={NONE_VALUE}>— Не выбрано —</SelectItem>
              {statesForAbstraction.map((s) => (
                <SelectItem key={s.value} value={s.name}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Второй ряд: оператор и значение из */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Оператор</Label>
          <Select
            value={effect.operator}
            onValueChange={(val: Operator) =>
              updateEffect(effect.id, { operator: val })
            }
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="w-full">
              {stateType === AbstractStateType.List &&
                Object.values(Operator)
                  .filter(
                    (op) =>
                      op !== Operator.Plus &&
                      op !== Operator.Minus &&
                      op !== Operator.Set
                  )
                  .map((op) => (
                    <SelectItem key={op} value={op}>
                      {op}
                    </SelectItem>
                  ))}
              {stateType === AbstractStateType.Enum && (
                <SelectItem key={Operator.Set} value={Operator.Set}>
                  {Operator.Set}
                </SelectItem>
              )}
              {stateType === AbstractStateType.Int &&
                Object.values(Operator)
                  .filter(
                    (op) => op === Operator.Plus || op === Operator.Minus
                  )
                  .map((op) => (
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
            value={effect.valueMode}
            onValueChange={(val: ValueMode) =>
              updateEffect(effect.id, {
                valueMode: val,
                literalValue:
                  val === ValueMode.Literal ? effect.literalValue ?? 0 : undefined,
              })
            }
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="w-full">
              {Object.values(ValueMode).map((mode) => (
                <SelectItem key={"value" + mode} value={mode}>
                  {mode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Третий ряд: в зависимости от valueMode */}
      {effect.valueMode === ValueMode.Literal && (
        <div>
          <Label className="text-xs">Величина</Label>
          <Input
            type="number"
            value={effect.literalValue ?? 0}
            onChange={(e) =>
              updateEffect(effect.id, {
                literalValue: Number(e.target.value),
              })
            }
          />
        </div>
      )}
      {effect.valueMode === ValueMode.State && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Область</Label>
            <Select
              value={effect.valueStateScope ?? Scope.Self}
              onValueChange={(val: Scope) =>
                updateEffect(effect.id, { valueStateScope: val })
              }
            >
              <SelectTrigger className="w-full px-1 py-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="w-full">
                {Object.values(Scope).map((scope) => (
                  <SelectItem key={"value" + scope} value={scope}>
                    {scope === Scope.Self ? "Self" : scope === Scope.Target ? "Target" : "Board"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Состояние значения</Label>
            <Select
              value={effect.valueStateName ?? NONE_VALUE}
              onValueChange={(val) => {
                const v = val === NONE_VALUE ? undefined : val;
                const selectedId = statesForValue.find((s) => s.name === v)?.value;
                console.log("Selected value state for effect:", {
                  effId: effect.id,
                  name: v,
                  id: selectedId,
                });
                updateEffect(effect.id, {
                  valueStateId: selectedId,
                  valueStateName: v,
                });
              }}
            >
              <SelectTrigger className="w-full px-1 py-1">
                <SelectValue placeholder="Выберите состояние" />
              </SelectTrigger>
              <SelectContent className="w-full">
                <SelectItem value={NONE_VALUE}>— Не выбрано —</SelectItem>
                {statesForValue.map((s) => (
                  <SelectItem key={s.value} value={s.name}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
      {effect.valueMode === ValueMode.StateWithOperation && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Область значения</Label>
              <Select
                value={effect.valueStateScope ?? Scope.Self}
                onValueChange={(val: Scope) =>
                  updateEffect(effect.id, { valueStateScope: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите область" />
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
              <Label className="text-xs">Состояние значения</Label>
              <Select
                value={effect.valueStateName ?? NONE_VALUE}
                onValueChange={(val) => {
                  const v = val === NONE_VALUE ? undefined : val;
                  const selectedId = statesForValue.find((s) => s.name === v)?.value;
                  updateEffect(effect.id, {
                    valueStateId: selectedId,
                    valueStateName: v,
                  });
                }}
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите состояние" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>— Не выбрано —</SelectItem>
                  {statesForValue.map((s) => (
                    <SelectItem key={s.value} value={s.name}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Операция над источником</Label>
              <Select
                value={effect.valueOperation ?? Operator.Pop}
                onValueChange={(val: Operator) =>
                  updateEffect(effect.id, { valueOperation: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите операцию" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(Operator)
                    .filter(
                      (op) =>
                        op !== Operator.Set &&
                        op !== Operator.Plus &&
                        op !== Operator.Minus
                    )
                    .map((op) => (
                      <SelectItem key={op} value={op}>
                        {op}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {effect.valueOperation === Operator.RemoveAt && (
              <div>
                <Label className="text-xs">Индекс</Label>
                <Input
                  type="number"
                  value={effect.valueOperationParam ?? 0}
                  onChange={(e) =>
                    updateEffect(effect.id, {
                      valueOperationParam: Number(e.target.value),
                    })
                  }
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Блок вероятностного эффекта */}
      <div className="flex items-center justify-between gap-4 border-t pt-3">
        <div className="flex items-center gap-2">
          <Switch
            checked={effect.probabilistic ?? false}
            onCheckedChange={(checked) =>
              updateEffect(effect.id, { probabilistic: checked })
            }
          />
          <Label className="text-xs">Вероятностный эффект</Label>
        </div>
        {effect.probabilistic && (
          <div className="flex items-center gap-2">
            <Label className="text-xs">Вероятность (0-1):</Label>
            <Input
              type="number"
              step={0.01}
              min={0}
              max={1}
              value={effect.probability ?? 0.5}
              onChange={(e) =>
                updateEffect(effect.id, {
                  probability: parseFloat(e.target.value) || 0,
                })
              }
              className="w-24 h-7"
            />
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => removeEffect(effect.id)}
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Удалить эффект
        </Button>
      </div>
    </div>
  );
};

