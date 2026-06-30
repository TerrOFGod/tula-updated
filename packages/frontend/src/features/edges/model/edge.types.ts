import { Edge } from "@xyflow/react"
import { EdgeSubtype, EdgeBlock } from '@tula/shared-types';

export type EdgePathType = 'bezier' | 'straight' | 'smoothstep'

export interface PositionHandler {
  x: number
  y: number
  active: number // -1 или индекс ребра
}

export interface PositionableEdgeData {
  type?: EdgePathType;
  positionHandlers?: PositionHandler[];
  edgeBlock?: EdgeBlock;
  edgeSubtype?: EdgeSubtype;
  probabilityValue?: number;
  conditionMode?: 'default' | 'custom';
  conditionOperator?: string;
  conditionValue?: string;
  toBeDeleted?: boolean;
  deadlocked?: boolean;
  highlighted?: boolean;
  [key: string]: unknown;
}

export type PositionableEdge = Edge<PositionableEdgeData, 'positionable-edge'>;
