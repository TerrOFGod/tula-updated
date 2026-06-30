// app/features/templates/model/template.types.ts

import { StructType } from '@tula/shared-types';
import { XYPosition } from "@xyflow/react";

export type TemplatePortType = "source" | "target";

export interface TemplatePort {
  id: string;
  name: string;
  description?: string;
  nodeId: string;        // internal node id
  handleType: TemplatePortType;
}

export interface TemplateParameter {
  key: string;
  label: string;
  type: "number" | "text" | "boolean" | "select";
  defaultValue: unknown;
  options?: { value: string; label: string }[]; // for select
  nodeDataPath: string;  // e.g., "sourceNode.generationRate" or "nodeId.field"
}

export interface TemplateNode {
  id: string;                     // scoped within template
  type: string;                   // ReactFlow node type (e.g., "sourceNode")
  struct: StructType;
  position: XYPosition;
  data: Record<string, unknown>;
}

export interface TemplateEdge {
  id: string;
  source: string;                 // refers to TemplateNode.id
  target: string;
  data?: Record<string, unknown>;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  nodeType: "entity" | "state" | "event" | "rule"; // NEW: restrict to Spec types
  icon?: string;
  nodes: TemplateNode[];
  edges: TemplateEdge[];
  inputPorts: TemplatePort[];
  outputPorts: TemplatePort[];
  parameters: TemplateParameter[];
  createdAt: number;
  updatedAt: number;
}

export type TemplatePreview = Pick<
  TemplateDefinition,
  "id" | "name" | "description" | "category" | "icon" | "createdAt"
>;

// Helper to generate unique IDs within template instantiation
export const generateScopedId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
