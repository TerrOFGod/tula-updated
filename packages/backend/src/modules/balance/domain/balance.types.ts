export interface TargetConfig {
  nodeId: string;
  targetValue: number;
  step: number;
  weight: number;
}

export interface ParameterConfig {
  id: string;
  type: 'edge' | 'sourceRate';
  min: number;
  max: number;
}

export interface EvolutionConfig {
  nodes: any[];
  edges: any[];
  parameters: ParameterConfig[];
  targets: TargetConfig[];
  steps?: number;
  generations?: number;
  popSize?: number;
  offspringSize?: number;
}

export interface EvolutionResult {
  bestParams: Record<string, number>;
  fitness: number;
  reports: Array<{ generation: number; bestFitness: number; avgFitness: number }>;
  message: string;
}

export interface BalanceJobStatus {
  id: string;
  status: 'running' | 'completed' | 'failed' | 'aborted' | 'waiting' | 'active' | 'delayed';
  progress: number;
  error?: string;
  result?: any;
}
