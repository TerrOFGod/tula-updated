// lib/node-info-fields.ts
import { StructType } from '@tula/shared-types';
import { ErasableNodeData } from '@/shared/types/xyflow';

export type InfoField =
  | { key: string; value: string | number; collapsible?: false }
  | { key: string; items: string[]; collapsible: true };

export function generateInfoFields(
  struct: StructType,
  data?: ErasableNodeData,
): InfoField[] {
  if (!data) return [];

  switch (struct) {
    case StructType.Source: {
      const fields: InfoField[] = [];
      const distributionType = data.distributionType as string | undefined;
      const triggerEvent = data.triggerEvent as string | undefined;
      const mean = data.mean as number | undefined;
      const stddev = data.stddev as number | undefined;
      const rate = data.rate as number | undefined;
      const startTurn = data.startTurn as number | undefined;
      const interval = data.interval as number | undefined;

      if (distributionType) {
        fields.push({ key: 'Type', value: distributionType });
      }

      if (distributionType === 'deterministic') {
        if (triggerEvent) fields.push({ key: 'Trigger', value: triggerEvent });
      } else if (distributionType === 'normal') {
        if (mean !== undefined && mean !== null) fields.push({ key: 'μ', value: mean });
        if (stddev !== undefined && stddev !== null) fields.push({ key: 'σ', value: stddev });
      } else if (distributionType === 'exponential') {
        if (rate !== undefined && rate !== null) fields.push({ key: 'λ', value: rate });
      } else if (distributionType === 'temporal') {
        if (startTurn !== undefined && startTurn !== null) fields.push({ key: 'Start(on turn)', value: startTurn });
        if (interval !== undefined && interval !== null) fields.push({ key: 'Interval(turn(s))', value: interval });
      }
      return fields;
    }

    case StructType.Consumer: {
      return [];
    }

    case StructType.Converter: {
      return [];
    }

    case StructType.Gate: {
      const fields: InfoField[] = [];
      const gateType = data.gateType as string | undefined;
      const condition = data.condition as string | undefined;
      if (gateType) fields.push({ key: 'Type', value: gateType });
      if (condition) {
        const short = condition.length > 15 ? condition.slice(0, 12) + '…' : condition;
        fields.push({ key: 'Cond', value: short });
      }
      return fields;
    }

    case StructType.Delay: {
      const fields: InfoField[] = [];
      const delaySteps = data.delaySteps as number | undefined;
      if (delaySteps !== undefined) fields.push({ key: 'Delay', value: `${delaySteps}t` });
      return fields;
    }

    case StructType.Trigger: {
      const fields: InfoField[] = [];
      const triggerEvent = data.triggerEvent as string | undefined;
      if (triggerEvent) fields.push({ key: 'Event', value: triggerEvent });
      return fields;
    }

    case StructType.End: {
      const fields: InfoField[] = [];
      const endType = data.endType as string | undefined;
      if (endType) fields.push({ key: 'Result', value: endType });
      return fields;
    }

    case StructType.Entity: {
      const fields: InfoField[] = [];
      const states = data.states as unknown[] | undefined;
      const events = data.events as unknown[] | undefined;
      const expanded = data.expanded as boolean | undefined;
      fields.push({ key: 'States', value: states?.length || 0 });
      fields.push({ key: 'Events', value: events?.length || 0 });
      if (expanded !== undefined) fields.push({ key: 'Expanded', value: expanded ? 'yes' : 'no' });
      return fields;
    }

    case StructType.Pool:
    case StructType.State: {
      const fields: InfoField[] = [];
      const type = data.type as string | undefined;
      const range = data.range as [number, number] | undefined;
      const enumValues = data.enumValues as unknown[] | undefined;
      const listType = data.listType as string | undefined;
      const maxItems = data.maxItems as number | undefined;
      const initialValue = data.initialValue as number | string | undefined;
      const value = data.value as number | string | undefined;
      if (type) fields.push({ key: 'Type', value: type });
      if (type === 'int' && range) fields.push({ key: 'Range', value: `${range[0]}–${range[1]}` });
      if (type === 'enum' && enumValues?.length) fields.push({ key: 'Enum values', value: enumValues.length });
      if (type === 'list') {
        if (listType) fields.push({ key: 'Of entity', value: listType });
        if (maxItems) fields.push({ key: 'Max items', value: maxItems });
      }
      if (initialValue !== undefined) fields.push({ key: 'Init', value: initialValue });
      const displayValue = data.visualValue !== undefined ? data.visualValue : value;
      if (displayValue !== undefined && struct === StructType.Pool) {
        fields.push({ key: 'Current', value: displayValue as string | number });
      }
      return fields;
    }

    case StructType.Event: {
      const fields: InfoField[] = [];
      const requires = data.requires as string | undefined;
      const effect = data.effect as string | undefined;
      const cooldown = data.cooldown as number | undefined;
      const probabilisticEffects = data.probabilisticEffects as Array<{ id: string; effect: string; probability: number }> | undefined;
      if (requires) {
        const short = requires.length > 20 ? requires.slice(0, 17) + '…' : requires;
        fields.push({ key: 'Requires', value: short });
      }
      if (effect) {
        const short = effect.length > 20 ? effect.slice(0, 17) + '…' : effect;
        fields.push({ key: 'Effect', value: short });
      }
      if (probabilisticEffects?.length) {
        const effectStrings = probabilisticEffects.map(
          (eff) => `P[${eff.effect}] = ${eff.probability}`,
        );
        if (effectStrings.length === 1) {
          fields.push({ key: 'Prob effect', value: effectStrings[0] });
        } else {
          fields.push({ key: 'Probabilistic effects', items: effectStrings, collapsible: true });
        }
      }
      if (cooldown) fields.push({ key: 'Cooldown', value: `${cooldown}t` });
      return fields;
    }

    case StructType.Rule: {
      const fields: InfoField[] = [];
      const when = data.when as string | undefined;
      const effect = data.effect as string | undefined;
      if (when) {
        const short = when.length > 20 ? when.slice(0, 17) + '…' : when;
        fields.push({ key: 'When', value: short });
      }
      if (effect) {
        const short = effect.length > 20 ? effect.slice(0, 17) + '…' : effect;
        fields.push({ key: 'Then', value: short });
      }
      return fields;
    }

    case StructType.Operator: {
      const fields: InfoField[] = [];
      const operator = data.operator as string | undefined;
      if (operator) fields.push({ key: 'Op', value: operator });
      return fields;
    }

    default:
      return [];
  }
}
