export type NodeId = string;
export type EdgeId = string;

export const NodePriority: Record<string, number> = {
  Source: 0,
  Consumer: 1,
  Pool: 2,
  Converter: 2,
  Gate: 2,
  Delay: 2,
  Trigger: 2,
  End: 2,
  Entity: 2,
  State: 2,
  Event: 2,
  Rule: 2,
  Operator: 2,
};

export interface SimNode {
  id: NodeId;
  type: string;
  data: Record<string, unknown>;
}

export interface SimEdge {
  id: EdgeId;
  source: NodeId;
  target: NodeId;
  data: Record<string, unknown>;
}

// Inner node state
export type PoolSimState = { type: "pool"; value: number };
export type DelaySimState = { type: "delay"; buffer: Array<{ id: string; amount: number; remainingSteps: number }> };
export type NodeState = PoolSimState | DelaySimState | { type: "default" };

export interface SimState {
  time: number;
  nodeStates: Map<NodeId, NodeState>;
}

// Transfer task before animation
export interface TransferTask {
  priority: number;
  sourceId: NodeId;
  targetId: NodeId;
  amount: number;
  skipWithdraw?: boolean;
  isTrigger: boolean;
  depth?: number;
}

// Animation token for UI
export interface Token {
  id: string;
  edgeId: EdgeId;
  sourceId: NodeId;
  targetId: NodeId;
  unitIndex: number;
  progress: number;
  startedAt: number;
  duration: number;
  isLast: boolean;
}

export type TransferEvent = {
  type: "TRANSFER";
  sourceId: string;
  targetId: string;
  amount: number;
  depth?: number;
};

export type NodeCommitEvent = {
  type: "NODE_COMMIT";
  nodeId: string;
  data: Record<string, unknown>;
};

export type SimEvent =
  | { type: "TOKEN_START"; token: Token }
  | { type: "TOKEN_FINISH"; token: Token }
  | { type: "NODE_UPDATED"; nodeId: string; data: Record<string, unknown> }
  | TransferEvent
  | NodeCommitEvent;

export type UnitEvent = {
  id: string;
  sourceId: string;
  targetId: string;
  unitIndex: number;
  total: number;
};

// Tree Types
export type TreeNodePriority = 0 | 1 | 2 | 3;

export type GameEndResult = "win" | "lose" | "draw";

export interface TransferTreeNode {
  id: string;
  sourceId: string;
  targetId: string;
  edgeId: string;
  amount: number;
  priority: TreeNodePriority;
  skipWithdraw: boolean;
  isTrigger: boolean;
  children: TransferTreeNode[];
  sourceType?: string;
  targetType?: string;
  edgeBlock?: string;
  edgeSubtype?: string;
  path?: string;
  bufferEntryId?: string;
  isConditional?: boolean;
  conditionOperator?: string;
  conditionValue?: string;
  conditionMode?: string;
  aborted?: boolean;
}

export interface TreeBuildContext {
  graph: any; // SimGraph but dynamic typed to prevent circular imports
  nodeStates: Map<string, NodeState>;
  time: number;
  random?: () => number;
  commitStore?: (nodeId: string, data: Record<string, unknown>) => void;
  missedEdges?: string[];
  parameters?: import('./parameter').Parameter[];
}

export type TreeStoreCommitCallback = (nodeId: string, data: Record<string, unknown>) => void | Promise<void>;

export type TreeCommitEvent =
  | {
      type: "NODE_UPDATED";
      nodeId: string;
      data: Record<string, unknown>;
    }
  | {
      type: "DELAY_BUFFERED";
      nodeId: string;
      amount: number;
      remainingSteps: number;
    }
  | {
      type: "GAME_END";
      nodeId: string;
      result: GameEndResult;
    }
  | {
      type: "TREE_COMMITTED";
      treeId: string;
      rootSourceId: string;
      rootTargetId: string;
      amount: number;
    };

export interface AnimationCallbacks {
  animateEdge: (edgeId: string, unitId: string) => Promise<void>;
  withdrawUnit: (tree: TransferTreeNode, unitIndex: number) => void | Promise<void>;
  depositUnit: (tree: TransferTreeNode, unitIndex: number) => void | Promise<void>;
  finalizeTree?: (tree: TransferTreeNode) => Promise<void> | void;
}

export type StepMode = 'micro' | 'component' | 'logicalTick' | 'session';

export type TickBoundaryReason =
  | 'node_complete'
  | 'pool_increment'
  | 'component_exit'
  | 'game_end'
  | 'wave_complete'
  | 'idle'
  | 'limit_exceeded';

export interface StepResult {
  trees: TransferTreeNode[];
  groups: TransferTreeNode[][];
  processedTrees: number;
  statePatches?: {
    nodeId: string;
    data: Record<string, unknown>;
  }[];
  events?: TreeCommitEvent[];
  time: number;
  resolvedEdgeValues?: Record<string, number>;
  missedEdges?: string[];
  pendingTasks?: PendingTransferTask[];
  rngState?: number[];
}

export interface TickTraceTransfer {
  edgeId: string;
  sourceId: string;
  targetId: string;
  amount: number;
  isTrigger: boolean;
}

export interface TickTraceMicroStep {
  stepIndex: number;
  transfers: TickTraceTransfer[];
  missedEdges: string[];
  activeNodeIds: string[];
}

export interface LogicalTickResult {
  microStepsExecuted: number;
  boundaryReached: boolean;
  boundaryReason?: TickBoundaryReason;
  limitExceeded: boolean;
  gameEnded: boolean;
  statePatches: Array<{ nodeId: string; data: Record<string, unknown> }>;
  events: TreeCommitEvent[];
  pendingTasks: PendingTransferTask[];
  resolvedEdgeValues: Record<string, number>;
  rngState?: number[];
  poolSnapshot: Record<string, number>;
  macroTrace?: TickTraceMicroStep[];
}

export interface EdgeFlowStat {
  activations: number;
  totalAmount: number;
}

export interface RunTicksResult {
  data: Record<string, number | string | boolean | undefined>[];
  ticksExecuted: number;
  microStepsExecuted: number;
  gameEnded: boolean;
  limitExceeded: boolean;
  statePatches: Array<{ nodeId: string; data: Record<string, unknown> }>;
  events: TreeCommitEvent[];
  pendingTasks: PendingTransferTask[];
  resolvedEdgeValues: Record<string, number>;
  rngState?: number[];
  edgeFlowStats?: Record<string, EdgeFlowStat>;
}

export interface BatchPoolStats {
  mean: number;
  min: number;
  max: number;
  p50: number;
  p95: number;
}

export interface BatchSessionRunSummary {
  runIndex: number;
  seed: number;
  ticksExecuted: number;
  microStepsExecuted: number;
  gameEnded: boolean;
  limitExceeded: boolean;
  finalPools: Record<string, number>;
  rngState?: number[];
}

export interface BatchSessionsResult {
  sessionsRequested: number;
  sessionsCompleted: number;
  ticksPerSession: number;
  baseSeed?: number;
  durationMs: number;
  totalTicks: number;
  totalMicroSteps: number;
  ticksPerSecond: number;
  finalPoolStats: Record<string, BatchPoolStats>;
  meanTimeline: Record<string, number>[];
  runs: BatchSessionRunSummary[];
}

export interface PendingTransferTask {
  sourceId: string;
  targetId: string;
  edgeId: string;
  amount: number;
  priority: TreeNodePriority;
  skipWithdraw: boolean;
  isTrigger: boolean;
  depth: number;
  ancestry: string[];
  path: string;
  parentTreeId?: string;
  bufferEntryId?: string;
}

export interface SimulationStepRequest {
  nodes: SimNode[];
  edges: SimEdge[];
  mode?: 'turn' | 'micro';
  limit?: number;
  pendingTasks?: PendingTransferTask[];
  parameters?: import('./parameter').Parameter[];
  rng?: import('./presentation').RngConfig;
}

export interface TreeEngineOptions {
  commitStore?: TreeStoreCommitCallback;
  random?: () => number;
  recordEvents?: boolean;
}

export interface Graph {
  id: number;
  countComponents: number;
  owner: string;
  created: string;
  modified: string;
  title: string;
  description: string;
}
