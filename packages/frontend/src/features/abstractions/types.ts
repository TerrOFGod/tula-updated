import { AbstractStateType, BooleanOperator, Operator, Scope, ValueMode } from '@tula/shared-types';

// Типы для описания абстракций сущностей (Entity), состояний и событий
export interface AbstractState {
  id: string;
  name: string;
  type: AbstractStateType;
  range?: [number, number];
  enumValues?: string[];
  listType?: string;         // имя абстракции сущности, если тип 'list'
  maxItems?: number;
  initialValue?: number;
}

// Эффект абстрактного события
export interface AbstractEventEffect {
  id: string;
  targetStateScope: Scope;
  targetStateName?: string;
  targetStateId?: string;    // ID состояния (внутри той же или целевой абстракции)
  operator: Operator;
  valueMode: ValueMode;
  literalValue?: number;
  valueStateScope?: Scope;
  valueStateName?: string;
  valueStateId?: string;
  // Новые поля для вероятностного эффекта
  probabilistic?: boolean;   // включён ли вероятностный режим
  probability?: number;      // вероятность выполнения эффекта (0-1), если probabilistic === true

  valueOperation?: Operator;        // только если valueMode = 'stateWithOperation'
  valueOperationParam?: number;          // для removeAt (индекс)
}

// Условие абстрактного события
export interface AbstractEventCondition {
  entityScope: Scope;
  entityAbstractionName?: string;   // имя абстракции для target
  stateId?: string;                  // ID состояния внутри указанной сущности
  operator: BooleanOperator;
  valueMode: ValueMode;
  literalValue?: number;
  valueStateScope?: Scope;
  valueStateId?: string;
}

export interface AbstractEvent {
  id: string;
  name: string;
  targetAbstractionName?: string;
  condition?: AbstractEventCondition;
  effects: AbstractEventEffect[];
  cooldown?: number;
  hasTrigger?: boolean;               // флаг, показывать ли блок триггера
  triggerEventScope?: Scope;
  triggerEventName?: string;
}

export interface EntityAbstraction {
  id: string;
  name: string;           // имя абстракции, например "Card"
  description: string;
  states: AbstractState[];
  events: AbstractEvent[];
  createdAt: number;
  updatedAt: number;
}

// Краткое представление для списка
export type AbstractionPreview = Pick<EntityAbstraction, 'id' | 'name' | 'description' | 'createdAt'>;
