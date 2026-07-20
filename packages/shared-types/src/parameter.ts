export type ParameterScope = 'global' | 'local';
export type ParameterType = 'static' | 'bound' | 'formula';

export interface BaseParameter {
  id: string;
  name: string;
  scope: ParameterScope;
  nodeId?: string;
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
  formula: string;
}

export type Parameter = StaticParameter | BoundParameter | FormulaParameter;
