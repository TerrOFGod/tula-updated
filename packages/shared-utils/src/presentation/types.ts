import {
  AggregatedEdgeItem,
  GraphPresentation,
  GroupDiagnosticSummary,
  ImplicitConditionDependency,
  Parameter,
  PresentationMode,
} from '@tula/shared-types';

export interface PresentationNodeLike {
  id: string;
  type?: string;
  parentId?: string;
  position?: { x: number; y: number };
  data?: Record<string, unknown>;
  hidden?: boolean;
  selected?: boolean;
  style?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface PresentationEdgeLike {
  id: string;
  source: string;
  target: string;
  type?: string;
  data?: Record<string, unknown>;
  style?: Record<string, unknown>;
  animated?: boolean;
  zIndex?: number;
  [key: string]: unknown;
}

export interface AutoVerificationItemLike {
  satisfied: boolean;
  message?: string;
}

export interface BuildCanvasProjectionInput<
  TNode extends PresentationNodeLike = PresentationNodeLike,
  TEdge extends PresentationEdgeLike = PresentationEdgeLike,
> {
  nodes: TNode[];
  edges: TEdge[];
  presentation: GraphPresentation | null;
  activeTabId: string;
  breadcrumbGroupIds: string[];
  presentationMode: PresentationMode;
  expandedGroupIds: Record<string, boolean>;
  showImplicitDependencies: boolean;
  parameters?: Parameter[];
  autoVerificationResults?: Record<string, AutoVerificationItemLike[]>;
}

export interface BuildCanvasProjectionOutput<
  TNode extends PresentationNodeLike = PresentationNodeLike,
  TEdge extends PresentationEdgeLike = PresentationEdgeLike,
> {
  viewNodes: Array<TNode | PresentationNodeLike>;
  viewEdges: Array<TEdge | PresentationEdgeLike>;
  aggregatedEdgesById: Record<string, AggregatedEdgeItem[]>;
  groupDiagnostics: Record<string, GroupDiagnosticSummary>;
  implicitDependencies: ImplicitConditionDependency[];
  activeRootGroupId?: string;
  isFullGraph: boolean;
}
