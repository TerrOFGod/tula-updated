export type ParameterScope = 'global' | 'local';
export type ParameterType = 'static' | 'bound' | 'formula';

export interface BaseParameter {
  id: string;
  name: string;
  scope: ParameterScope;
  nodeId?: string; // If local, which node does it belong to (e.g. an abstraction node)
  type: ParameterType;
}

export interface StaticParameter extends BaseParameter {
  type: 'static';
  value: number;
}

export interface BoundParameter extends BaseParameter {
  type: 'bound';
  targetPoolId: string;
}

export interface FormulaParameter extends BaseParameter {
  type: 'formula';
  formula: string; // e.g. "max(param1, param2)"
}

export type Parameter = StaticParameter | BoundParameter | FormulaParameter;
