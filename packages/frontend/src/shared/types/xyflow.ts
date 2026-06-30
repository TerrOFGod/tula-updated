import { Node, Edge } from "@xyflow/react";
import { StructType } from '@tula/shared-types';

export type ErasableNodeData = {
  label?: string;
  struct: StructType;
  name?: string;
  expanded?: boolean;
  hidden?: boolean;
  toBeDeleted?: boolean;
  // additional props for specific nodes
  [key: string]: unknown;
};

export type ErasableNode = Node<ErasableNodeData, "erasable-node">;

export type ErasableEdgeData = {
  toBeDeleted?: boolean;
  [key: string]: unknown;
};

export type ErasableEdge = Edge<ErasableEdgeData, "erasable-edge">;
