import { useCallback } from "react";
import { useStore } from "@/shared/store/store";
import { Node, XYPosition, useReactFlow } from "@xyflow/react";
import { TemplateDefinition } from "../model/template.types";
import { StructType } from '@tula/shared-types';
import { nanoid } from "nanoid/non-secure";
import { PoolNodeData } from "../../nodes/model/node.types";

export const useTemplateInstantiation = () => {
  const addNodes = useStore((state) => state.addNodes);
  const addEdge = useStore((state) => state.addEdge);
  const templates = useStore((state) => state.templates);
  const { fitView } = useReactFlow();

  const instantiateTemplate = useCallback(
    async (templateId: string, dropPosition: XYPosition) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) {
        console.error(`Template ${templateId} not found`);
        return;
      }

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
          defaultData = {
            expanded: true,
            valueType: "int",
            range: [0, 100],
            initialValue: 0,
          };
          break;
        case "event":
          compoundNodeType = "eventNode";
          struct = StructType.Event;
          defaultData = {
            expanded: true,
            requires: "",
            effect: "",
            probabilisticEffects: [],
          };
          break;
        case "rule":
          compoundNodeType = "ruleNode";
          struct = StructType.Rule;
          defaultData = { expanded: true, when: "", effect: "" };
          break;
        default:
          console.error(`Unsupported template type: ${specType}`);
          return;
      }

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
          ...template.parameters?.reduce(
            (acc, p) => ({ ...acc, [p.key]: p.defaultValue }),
            {},
          ),
        },
      };

      // Create child nodes with relative positions
      const childNodes = template.nodes.map((tNode) => {
        const newId = nanoid();
        return {
          id: newId,
          type: tNode.type,
          position: {
            x: dropPosition.x + tNode.position.x,
            y: dropPosition.y + tNode.position.y,
          },
          parentId: compoundNodeId,
          extent: "parent" as const,
          data: { ...tNode.data, struct: tNode.struct },
        };
      });

      const entityPoolNodes = childNodes.filter(
        (node) => node.type === "poolNode" && node.parentId === compoundNode.id,
      );

      const generatedStates = entityPoolNodes.map((pool) => {
        const data = pool.data as Partial<PoolNodeData>;

        const poolType = data.type || "int";

        return {
          id: pool.id,
          name: data.name || "",
          type: poolType,

          range: poolType === "int" ? data.range || [0, 100] : undefined,

          enumValues: poolType === "enum" ? data.enumValues || [] : undefined,

          listType: poolType === "list" ? data.listType || "" : undefined,

          maxItems: poolType === "list" ? data.maxItems || 5 : undefined,

          initialValue:
            poolType !== "list" ? (data.initialValue ?? 0) : undefined,
        };
      });

      compoundNode.data = {
        ...compoundNode.data,
        states: generatedStates,
      };

      // Add all nodes at once
      addNodes([compoundNode, ...childNodes]);

      // Build ID map for edges
      const idMap = new Map<string, string>();
      template.nodes.forEach((tNode, idx) => {
        idMap.set(tNode.id, childNodes[idx].id);
      });

      // Add edges after nodes exist
      for (const tEdge of template.edges) {
        const sourceId = idMap.get(tEdge.source);
        const targetId = idMap.get(tEdge.target);
        if (sourceId && targetId) {
          const newEdge = {
            id: nanoid(),
            source: sourceId,
            target: targetId,
            type: "positionable-edge",
            data: {
              ...(tEdge.data || {}),
              type: "bezier",
              positionHandlers: [],
              toBeDeleted: false,
            },
          };
          addEdge(newEdge);
        }
      }

      // Ensure the new nodes are visible
      setTimeout(() => fitView({ duration: 300, padding: 0.2 }), 100);
      console.log(
        `Instantiated template "${template.name}" as ${compoundNodeType} at`,
        dropPosition,
      );
    },
    [templates, addNodes, addEdge, fitView],
  );

  return { instantiateTemplate };
};
