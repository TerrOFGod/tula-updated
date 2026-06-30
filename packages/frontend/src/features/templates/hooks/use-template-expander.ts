// app/features/templates/hooks/use-template-expander.ts

import { useCallback } from "react";
import { useStore } from "@/shared/store/store";
import { Node, Edge } from "@xyflow/react";
import { TemplateDefinition } from "../model/template.types";
import { StructType } from '@tula/shared-types';
import { nanoid } from "nanoid/non-secure";

export const useTemplateExpander = () => {
  const templates = useStore((state) => state.templates);

  const expandTemplate = useCallback(
    (
      templateId: string,
      dropPosition: { x: number; y: number },
      currentNodes: Node[],
      currentEdges: Edge[]
    ): { nodes: Node[]; edges: Edge[] } => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) {
        console.error(`Template ${templateId} not found`);
        return { nodes: currentNodes, edges: currentEdges };
      }

      // Determine the compound node type based on template.nodeType
      const specType = template.nodeType || "entity";
      let compoundNodeType = "";
      let struct: StructType;
      let defaultData = {};

      switch (specType) {
        case "entity":
          compoundNodeType = "entityNode";
          struct = StructType.Entity;
          defaultData = { expanded: true, states: [], events: [] };
          break;
        case "state":
          compoundNodeType = "stateNode";
          struct = StructType.State;
          defaultData = { valueType: "int", range: [0, 100], initialValue: 0 };
          break;
        case "event":
          compoundNodeType = "eventNode";
          struct = StructType.Event;
          defaultData = { requires: "", effect: "", probabilisticEffects: [] };
          break;
        case "rule":
          compoundNodeType = "ruleNode";
          struct = StructType.Rule;
          defaultData = { when: "", effect: "" };
          break;
        default:
          console.error(`Unsupported template type: ${specType}`);
          return { nodes: currentNodes, edges: currentEdges };
      }

      // Create the compound node
      const compoundNodeId = nanoid();
      const compoundNode: Node = {
        id: compoundNodeId,
        type: compoundNodeType,
        position: dropPosition,
        data: {
          struct,
          label: template.name,
          name: template.name,
          ...defaultData,
        },
      };

      // Create child nodes with parentId and relative positions
      const childNodes: Node[] = [];
      const idMap = new Map<string, string>();

      for (const tNode of template.nodes) {
        const newId = nanoid();
        idMap.set(tNode.id, newId);
        childNodes.push({
          id: newId,
          type: tNode.type,
          position: {
            x: dropPosition.x + tNode.position.x,
            y: dropPosition.y + tNode.position.y,
          },
          parentId: compoundNodeId,
          extent: "parent",
          data: { ...tNode.data, struct: tNode.struct },
        });
      }

      // Create edges referencing the new child IDs
      const childEdges: Edge[] = [];
      for (const tEdge of template.edges) {
        const sourceId = idMap.get(tEdge.source);
        const targetId = idMap.get(tEdge.target);
        if (sourceId && targetId) {
          childEdges.push({
            id: nanoid(),
            source: sourceId,
            target: targetId,
            type: "positionable-edge",
            data: { ...(tEdge.data || {}), type: "bezier", positionHandlers: [], toBeDeleted: false },
          });
        }
      }

      return {
        nodes: [...currentNodes, compoundNode, ...childNodes],
        edges: [...currentEdges, ...childEdges],
      };
    },
    [templates]
  );

  return { expandTemplate };
};
