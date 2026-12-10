export type NodeVisualRole = 'domain' | 'technical';

export type PresentationMode = 'mechanics' | 'implementation';

export type EdgeChannelKind =
  | 'resource'
  | 'trigger'
  | 'modifier'
  | 'probabilistic'
  | 'implicit_condition';

export interface PrefixSubGroupRule {
  id: string;
  pattern: string;
  isRegex?: boolean;
  subGroupIdSuffix: string;
  subGroupTitle: string;
  layoutHint?: 'zone_left_center_right' | 'metric_strip' | 'free';
}

export interface PrefixGroupingRule {
  id: string;
  target: 'id' | 'name' | 'both';
  pattern: string;
  isRegex?: boolean;
  groupId: string;
  groupTitle: string;
  subGroupRules?: PrefixSubGroupRule[];
  metricStripPattern?: string;
  priority: number;
}

export interface PortCustomization {
  customLabel?: string;
  order?: number;
  color?: string;
}

export interface PortDefinition {
  id: string;
  label: string;
  customLabel?: string;
  direction: 'in' | 'out' | 'bidirectional';
  channelKind: EdgeChannelKind;
  internalNodeIds: string[];
  internalEdgeIds?: string[];
  order?: number;
  color?: string;
  isCustom?: boolean;
}

export type PrefixGroupingMode = 'auto' | 'universal' | 'dronestack' | 'custom';

export interface GroupCustomization {
  customTitle?: string;
  accentColor?: string;
}

export interface SubgraphGroup {
  id: string;
  title: string;
  parentGroupId?: string;
  nodeIds: string[];
  ports: PortDefinition[];
  collapsedByDefault?: boolean;
  layoutHint?: 'zone_left_center_right' | 'metric_strip' | 'free';
  accentColor?: string;
  isManual?: boolean;
}

export interface GraphViewTab {
  id: string;
  title: string;
  rootGroupId?: string;
  groupPath?: string[];
  isFullGraph?: boolean;
  isSystem?: boolean;
  pinned?: boolean;
  ephemeral?: boolean;
  viewport?: { x: number; y: number; zoom: number };
}

export interface TickBoundaryConfig {
  mode: 'node_complete' | 'pool_increment' | 'component_exit';
  markerNodeId?: string;
  markerNodeName?: string;
  tickPoolId?: string;
  maxMicroStepsPerTick: number;
}

export type ScopedEdgePathType = 'bezier' | 'smoothstep' | 'straight';

export interface ScopedEdgeWaypointConfig {
  points: Array<{ x: number; y: number }>;
  pathType?: ScopedEdgePathType;
}

export interface GraphPresentation {
  version: number;
  groups: SubgraphGroup[];
  views: GraphViewTab[];
  prefixRules: PrefixGroupingRule[];
  groupingMode?: PrefixGroupingMode;
  nodeRoles: Record<string, NodeVisualRole>;
  groupPositions?: Record<string, { x: number; y: number }>;
  scopedNodePositions?: Record<string, Record<string, { x: number; y: number }>>;
  scopedEdgeWaypoints?: Record<string, Record<string, ScopedEdgeWaypointConfig>>;
  tickBoundary?: TickBoundaryConfig;
  instances?: Record<string, SubgraphInstanceMeta>;
  portCustomizations?: Record<string, PortCustomization>;
  groupCustomizations?: Record<string, GroupCustomization>;
}

export interface ImplicitConditionDependency {
  id: string;
  sourceNodeId: string;
  sourcePoolName: string;
  targetNodeId: string;
  edgeId: string;
  conditionExpr: string;
}

export interface AggregatedEdgeItem {
  edgeId: string;
  sourceId: string;
  sourceName: string;
  targetId: string;
  targetName: string;
  channelKind: EdgeChannelKind;
  edgeSubtype?: string;
  conditionOperator?: string;
  conditionValue?: string;
  value?: number | string;
  probability?: number | string;
}

export interface GroupDiagnosticSummary {
  errorCount: number;
  warningCount: number;
  deadlockedCount: number;
  failedVerificationCount: number;
  firstProblemNodeId?: string;
  problemGroupPath: string[];
}

export interface RngConfig {
  useSeed: boolean;
  seed: number;
  state?: number[];
}

export interface SubgraphTemplate {
  id: string;
  name: string;
  version: string;
  description?: string;
  paramSchema: Array<{
    key: string;
    label: string;
    group: 'class' | 'behavior' | 'initial';
    type: 'number' | 'boolean' | 'string';
    defaultValue: number | boolean | string;
  }>;
  derivedBindings: Array<{
    targetNodeRef: string;
    targetField: string;
    expression: string;
  }>;
  nodes: Array<Record<string, unknown>>;
  edges: Array<Record<string, unknown>>;
  ports: PortDefinition[];
  subGroups?: Array<{
    idSuffix: string;
    title: string;
    nodeRefs: string[];
    layoutHint?: 'zone_left_center_right' | 'metric_strip' | 'free';
  }>;
  nodeRoles?: Record<string, NodeVisualRole>;
  parameters?: import('./parameter').Parameter[];
  globalPoolNames?: string[];
}

export interface SubgraphInstanceMeta {
  instanceId: string;
  groupId: string;
  templateId: string;
  templateVersion: string;
  instancePrefix: string;
  paramValues: Record<string, number | boolean | string>;
  externalBindings: Record<string, string>;
  detached?: boolean;
}
