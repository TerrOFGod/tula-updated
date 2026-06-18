// app/features/forms/components/blocks/probabilistic-effects-editor.tsx
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2 } from "lucide-react";
import { EventEffectGroup } from "../fields/event-effect-group";
import { LeafField } from "@/lib/schema-form/types";

// Тип для одного вероятностного эффекта – включает поля эффекта (как в обычном событии)
export interface ProbabilisticEffect {
  id: string;
  // Поля эффекта (такие же, как в event-effect-group)
  targetStateId?: string;
  operator?: "+" | "-";
  valueMode?: "literal" | "state";
  literalValue?: number;
  valueStateScope?: "self" | "target";
  valueStateId?: string;
  // Вероятность (0-1)
  probability: number;
}

interface ProbabilisticEffectsEditorProps {
  effects: ProbabilisticEffect[];
  onChange: (effects: ProbabilisticEffect[]) => void;
  label?: string;
  disabled?: boolean;
  context?: unknown;
}

export const ProbabilisticEffectsEditor = ({
  effects,
  onChange,
  label = "Probabilistic Effects",
  disabled,
  context,
}: ProbabilisticEffectsEditorProps) => {
  const addEffect = () => {
    const newEffect: ProbabilisticEffect = {
      id: crypto.randomUUID(),
      operator: "+",
      valueMode: "literal",
      literalValue: 0,
      probability: 0.5,
    };
    onChange([...effects, newEffect]);
  };

  const removeEffect = (id: string) => {
    onChange(effects.filter((eff) => eff.id !== id));
  };

  const updateEffect = (id: string, updates: Partial<ProbabilisticEffect>) => {
    onChange(
      effects.map((eff) =>
        eff.id === id ? { ...eff, ...updates } : eff
      )
    );
  };

  // Обработчик изменений полей эффекта, который получает (key, value) от EventEffectGroup
  const handleEffectChange = (id: string) => (key: string, value: unknown) => {
    updateEffect(id, { [key]: value } as Partial<ProbabilisticEffect>);
  };

  // Фиктивное поле для передачи в EventEffectGroup (тип event-effect-group)
  const fakeField: LeafField = {
    key: "probabilistic-effect-group",
    label: "Effect",
    type: "event-effect-group",
    defaultValue: {},
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Label>{label}</Label>
        <Button
          variant="outline"
          size="sm"
          onClick={addEffect}
          disabled={disabled}
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Probabilistic Effect
        </Button>
      </div>
      {effects.map((eff, index) => (
        <Card key={eff.id} className="relative border shadow-sm">
          <CardHeader className="p-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Effect #{index + 1}</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeEffect(eff.id)}
              disabled={disabled}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-3 pt-0 space-y-4">
            {/* Блок эффекта – используем EventEffectGroup */}
            <EventEffectGroup
              field={fakeField}
              value={null}
              onChange={handleEffectChange(eff.id)}
              disabled={disabled}
              context={context}
              data={eff as unknown as Record<string, unknown>} // передаём объект эффекта как data, чтобы EventEffectGroup читал из него поля
            />
            {/* Поле вероятности */}
            <div className="space-y-1">
              <Label className="text-xs">Probability (0-1)</Label>
              <Input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={eff.probability}
                onChange={(e) =>
                  updateEffect(eff.id, {
                    probability: parseFloat(e.target.value) || 0,
                  })
                }
                disabled={disabled}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};