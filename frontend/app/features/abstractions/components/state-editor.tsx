import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { AbstractState, EntityAbstraction } from '../types';
import { useStore } from '@/app/store/store';
import { AbstractStateType } from "shared";

interface StateEditorProps {
  state: AbstractState;
  abstractions: EntityAbstraction[]; // Список доступных абстракций для выбора типа элементов списка
  onChange: (updates: Partial<AbstractState>) => void;
  onRemove: () => void;
  currentAbstractionName?: string;
}

export const StateEditor: React.FC<StateEditorProps> = ({ state, abstractions, onChange, onRemove, currentAbstractionName }) => {
  const title = state.name?.trim() ? state.name : "Новое состояние";

  return (
    <Accordion type="single" collapsible className="border rounded-lg">
      <AccordionItem value={state.id} className="border-0">
        <div className="flex items-center pr-2 justify-between">
          <AccordionTrigger className="flex-1 px-4 py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{title}</span>
              <span className="text-xs text-muted-foreground">({state.type})</span>
            </div>
          </AccordionTrigger>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <AccordionContent className="px-4 pb-4 pt-0 space-y-4">
          {/* Название состояния */}
          <div>
            <Label>Название состояния</Label>
            <Input 
              value={state.name} 
              onChange={(e) => onChange({ name: e.target.value })} 
              placeholder="например, HP, Mana"
            />
          </div>

          {/* Тип */}
          <div>
            <Label>Тип</Label>
            <Select value={state.type} onValueChange={(val: AbstractStateType) => onChange({ type: val })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="int">Целое число</SelectItem>
                <SelectItem value="enum">Перечисление</SelectItem>
                <SelectItem value="list">Список</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Поля в зависимости от типа */}
          {state.type === 'int' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Мин.</Label>
                <Input
                  type="number"
                  value={state.range?.[0] ?? 0}
                  onChange={(e) => onChange({ range: [Number(e.target.value), state.range?.[1] ?? 100] })}
                />
              </div>
              <div>
                <Label>Макс.</Label>
                <Input
                  type="number"
                  value={state.range?.[1] ?? 100}
                  onChange={(e) => onChange({ range: [state.range?.[0] ?? 0, Number(e.target.value)] })}
                />
              </div>
            </div>
          )}

          {state.type === 'enum' && (
            <div>
              <Label>Значения (через запятую)</Label>
              <Input
                value={state.enumValues?.join(', ') ?? ''}
                onChange={(e) => onChange({ enumValues: e.target.value.split(',').map((s) => s.trim()) })}
                placeholder="например, Fire, Water, Earth"
              />
            </div>
          )}

          {state.type === 'list' && (
            <>
              <div>
                <Label>Тип элементов (абстракция)</Label>
                <Select
                  value={state.listType ?? ''}
                  onValueChange={(val) => onChange({ listType: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите абстракцию" />
                  </SelectTrigger>
                  <SelectContent>
                    {abstractions.map((a) => (
                      <SelectItem key={a.id} value={a.name}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Макс. элементов</Label>
                <Input
                  type="number"
                  value={state.maxItems ?? 5}
                  onChange={(e) => onChange({ maxItems: Number(e.target.value) })}
                />
              </div>
            </>
          )}

          {/* Начальное значение */}
          <div>
            <Label>Начальное значение</Label>
            <Input
              type="number"
              value={state.initialValue ?? 0}
              onChange={(e) => onChange({ initialValue: Number(e.target.value) })}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
