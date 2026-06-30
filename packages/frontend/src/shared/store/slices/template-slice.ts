import { StateCreator } from "zustand";
import { XYPosition } from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";
import {
  TemplateDefinition,
  TemplatePreview,
} from "@/app/features/templates/model/template.types";
import { StructType } from '@tula/shared-types';

const DEMO_TEMPLATE: TemplateDefinition = {
  id: "demo_counter",
  name: "Counter",
  description: "A simple counter that increments from a source into a pool",
  category: "Basic",
  nodeType: "entity",
  icon: "Plus",
  nodes: [
    {
      id: "src1",
      type: "sourceNode",
      struct: StructType.Source,
      position: { x: 50, y: 100 },
      data: { generationRate: 1, distributionType: "deterministic", name: "Generator" },
    },
    {
      id: "pool1",
      type: "poolNode",
      struct: StructType.Pool,
      position: { x: 250, y: 100 },
      data: { type: "int", range: [0, 100], initialValue: 0, value: 0, name: "Counter" },
    },
  ],
  edges: [
    {
      id: "e1",
      source: "src1",
      target: "pool1",
      data: { edgeBlock: "resource", edgeSubtype: "default" },
    },
  ],
  inputPorts: [],
  outputPorts: [],
  parameters: [
    {
      key: "generationRate",
      label: "Generation Rate",
      type: "number",
      defaultValue: 1,
      nodeDataPath: "src1.generationRate",
    },
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export type TemplateTab = "simulation" | "templates";

export interface TemplateSlice {
  templates: TemplateDefinition[];
  selectedTab: TemplateTab;
  editingTemplateId: string | null;

  setSelectedTab: (tab: TemplateTab) => void;

  addTemplate: (template: TemplateDefinition) => void;
  updateTemplate: (id: string, updates: Partial<TemplateDefinition>) => void;
  removeTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => void;

  openTemplateEditor: (templateId?: string | null) => void;
  closeTemplateEditor: () => void;

  getTemplatePreviews: () => TemplatePreview[];
}

export const createTemplateSlice: StateCreator<TemplateSlice> = (set, get) => ({
  templates: [DEMO_TEMPLATE],
  selectedTab: "simulation",
  editingTemplateId: null,

  setSelectedTab: (tab) => set({ selectedTab: tab }),

  addTemplate: (template) =>
    set((state) => ({
      templates: [...state.templates, template],
    })),

  updateTemplate: (id, updates) =>
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              id,
              createdAt: updates.createdAt ?? t.createdAt,
              updatedAt: Date.now(),
            }
          : t,
      ),
    })),

  removeTemplate: (id) =>
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    })),

  duplicateTemplate: (id) => {
    const original = get().templates.find((t) => t.id === id);
    if (!original) return;

    const now = Date.now();
    const copy: TemplateDefinition = {
      ...original,
      id: `template_${now}_${nanoid(6)}`,
      name: `${original.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
      nodes: original.nodes.map((n) => ({ ...n, data: { ...n.data } })),
      edges: original.edges.map((e) => ({ ...e, data: e.data ? { ...e.data } : undefined })),
    };

    set((state) => ({
      templates: [...state.templates, copy],
    }));
  },

  openTemplateEditor: (templateId = null) =>
    set({
      selectedTab: "templates",
      editingTemplateId: templateId,
    }),

  closeTemplateEditor: () =>
    set({
      selectedTab: "simulation",
      editingTemplateId: null,
    }),

  getTemplatePreviews: () => {
    const templates = get().templates;
    return templates.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      category: t.category,
      icon: t.icon,
      createdAt: t.createdAt,
    }));
  },
});
