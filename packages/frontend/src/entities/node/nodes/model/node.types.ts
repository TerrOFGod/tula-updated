import { Node } from '@xyflow/react';
import { StructType } from '@tula/shared-types';
import { StateType, EventType } from '@/shared/types/node-details-types';
import { AbstractStateType, EndType, GateType } from '@tula/shared-types';

// Базовые данные для любого узла
export interface BaseNodeData {
  struct: StructType;
  label?: string;
  name?: string;
  toBeDeleted?: boolean;
  hidden?: boolean;        // для дочерних узлов (pool внутри Entity)
  expanded?: boolean;      // для Entity
  parentEntityId?: string; // для дочерних pool
  stateId?: string;        // связь с состоянием Entity
  deadlocked?: boolean;
  highlighted?: boolean;
  clusterColor?: string;
  [key: string]: unknown;
}

// Специфичные узлы – пересекаются с BaseNodeData, можно расширять
export interface SourceNodeData extends BaseNodeData {
  generationRate: number;
  distributionType?: string;
  triggerEvent?: string;
  mean?: number;
  stddev?: number;
  rate?: number;
  startTurn?: number;
  interval?: number;
}

export interface PoolNodeData extends BaseNodeData {
  type: AbstractStateType;
  range?: [number, number];
  enumValues?: string[];
  listType?: string;
  maxItems?: number;
  initialValue?: number;
  value?: number;
  sendAmount?: number;
  const?: boolean;
}

export interface ConverterNodeData extends BaseNodeData {
  conversionIn: number;
  conversionOut: number;
  converterProbEffects?: Array<{ id: string; conversionIn: number; conversionOut: number; probability: number }>;
}

export interface GateNodeData extends BaseNodeData {
  gateType: GateType;
  condition?: string;
}

export interface DelayNodeData extends BaseNodeData {
  delaySteps: number;
}

export interface EndNodeData extends BaseNodeData {
  endType: EndType;
}

export interface TriggerNodeData extends BaseNodeData {
  triggerEvent: string;
}

export interface ConsumerNodeData extends BaseNodeData {
  consumptionAmount: number;
}

export interface EntityNodeData extends BaseNodeData {
  states?: StateType[];
  events?: EventType[];
  expanded: boolean;
}

export interface StateNodeData extends BaseNodeData {
  valueType: AbstractStateType;
  range?: [number, number];
  enumValues?: string[];
  listType?: string;
  maxItems?: number;
  initialValue?: number;
}

export interface EventNodeData extends BaseNodeData {
  requires: string;
  effect: string;
  probabilisticEffects?: Array<{ id: string; effect: string; probability: number }>;
  cooldown?: number;
  probabilityOverrides?: Record<string, number>;
}

export interface RuleNodeData extends BaseNodeData {
  when: string;
  effect: string;
}

export interface OperatorNodeData extends BaseNodeData {
  operator: 'X' | 'F' | 'G' | 'U';
}

export interface ReferenceNodeData extends BaseNodeData {
  targetNodeId: string;
  targetNodeName?: string;
}

export interface SpawnerNodeData extends BaseNodeData {
}

// Объединённый тип для всех узлов
export type AnyNodeData = 
  | SourceNodeData
  | PoolNodeData
  | ConverterNodeData
  | GateNodeData
  | DelayNodeData
  | EndNodeData
  | TriggerNodeData
  | ConsumerNodeData
  | EntityNodeData
  | StateNodeData
  | EventNodeData
  | RuleNodeData
  | OperatorNodeData
  | ReferenceNodeData
  | SpawnerNodeData;

export type AnyNode = Node<AnyNodeData>;
