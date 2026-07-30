import { EntityAbstraction, AbstractState, AbstractEvent } from '../types';
import { AbstractStateType, BooleanOperator, Operator, Scope, ValueMode } from '@tula/shared-types';

export function generateSpecFromAbstraction(abstraction: EntityAbstraction): string {
  let spec = `Entity ${abstraction.name} {\n`;

  if (abstraction.states.length > 0) {
    spec += `  State {\n`;
    for (const state of abstraction.states) {
      spec += `    ${state.name}: `;
      if (state.type === AbstractStateType.Int) {
        if (state.range) {
          spec += `Int[${state.range[0]}, ${state.range[1]}]\n`;
        } else {
          spec += `Int\n`;
        }
      } else if (state.type === AbstractStateType.Enum && state.enumValues) {
        spec += `Enum(${state.enumValues.join(', ')})\n`;
      } else if (state.type === AbstractStateType.List && state.listType) {
        spec += `List<${state.listType}>\n`;
      } else {
        spec += `Int\n`; // fallback
      }
    }
    spec += `  }\n`;
  }

  for (const event of abstraction.events) {
    spec += `  Event ${event.name} {\n`;
    if (event.targetAbstractionName) {
      spec += `    Target: ${event.targetAbstractionName}\n`;
    }
    
    if (event.condition) {
      const scope = event.condition.entityScope === Scope.Target ? 'Target' : 'Self';
      const opMap: Record<string, string> = {
        [BooleanOperator.Equal]: '==',
        [BooleanOperator.NotEqual]: '!=',
        [BooleanOperator.Less]: '<',
        [BooleanOperator.LessOrEqual]: '<=',
        [BooleanOperator.More]: '>',
        [BooleanOperator.MoreOrEqual]: '>='
      };
      const op = opMap[event.condition.operator] || '==';
      
      let rhs = '';
      if (event.condition.valueMode === ValueMode.Literal) {
        rhs = String(event.condition.literalValue);
      } else {
        const rhsScope = event.condition.valueStateScope === Scope.Target ? 'Target' : 'Self';
        rhs = `${rhsScope}.${event.condition.valueStateId}`;
      }
      spec += `    Requires: ${scope}.${event.condition.stateId} ${op} ${rhs}\n`;
    }

    let effectIndex = 1;
    for (const effect of event.effects) {
      const targetScope = effect.targetStateScope === Scope.Target ? 'Target' : 'Self';
      
      const opMap: Record<string, string> = {
        [Operator.Plus]: '+=',
        [Operator.Minus]: '-=',
        [Operator.Set]: '=',
      };
      const op = opMap[effect.operator] || '=';
      
      let rhs = '';
      if (effect.valueMode === ValueMode.Literal) {
        rhs = String(effect.literalValue);
      } else {
        const rhsScope = effect.valueStateScope === Scope.Target ? 'Target' : 'Self';
        rhs = `${rhsScope}.${effect.valueStateName || effect.valueStateId}`;
      }

      const expression = `${targetScope}.${effect.targetStateName || effect.targetStateId} ${op} ${rhs}`;
      
      if (effect.probabilistic) {
        spec += `    Effect ${effectIndex}: P[${expression}] = ${effect.probability ?? 1.0}\n`;
      } else {
        spec += `    Effect ${effectIndex}: ${expression}\n`;
      }
      
      effectIndex++;
    }
    
    spec += `  }\n`;
  }

  spec += `}`;
  return spec;
}
