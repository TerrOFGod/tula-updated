export enum ValueMode {
  Literal = 'literal',
  State = 'state',
  StateWithOperation = 'stateWithOperation'
}

export enum Scope {
  Self = 'self',
  Target = 'target',
  Board = 'board'
}

export enum Operator {
  Plus = '+',
  Minus = '-',
  Set = '=',
  Add = 'add',
  Remove = 'remove',
  Pop = 'pop',
  PopLast = 'popLast',
  RemoveAt = 'removeAt',
  Peek = 'peek',
  Spawn = 'spawn',
}

export enum BooleanOperator {
  Equal = '==',
  NotEqual = '!=',
  More = '>',
  Less = '<',
  MoreOrEqual = '>=',
  LessOrEqual = '<='
}

export enum EdgeBlock {
  Resource = 'resource',
  Trigger = 'trigger'
}

export enum EdgeSubtype {
  Default = 'default',
  Conditional = 'conditional',
  Probabilistic = 'probabilistic',
  Modifier = 'modifier'
}

export enum AbstractStateType {
  Int = 'int',
  Enum = 'enum',
  List = 'list'
}

export enum GateType {
  Probabilistic = 'probabilistic',
  Deterministic = 'deterministic'
}

export enum DistributionType {
  Deterministic = 'deterministic',
  Normal = 'normal',
  Exponential = 'exponential',
  Temporal = 'temporal'
}

export enum EndType {
  Win = 'win',
  Lose = 'lose',
  Draw = 'draw'
}

export enum StructType {
  Source = "Source",
  Pool = "Pool",
  Consumer = "Consumer",
  Converter = "Converter",
  Gate = "Gate",
  Delay = "Delay",
  Trigger = "Trigger",
  End = "End",
  Entity = "Entity",
  State = "State",
  Event = "Event",
  Rule = "Rule",
  Operator = "Operator",
  Spawner = "Spawner",
}

export enum EdgesTypes {
  DEFAULT = "Default",
  SMOOTH_STEP = "SmoothStep",
  BEZIER = "Bezier",
}
