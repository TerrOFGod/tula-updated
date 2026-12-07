import { useCallback } from "react";
import { useReactFlow, XYPosition } from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";

import { useStore } from "@/state/store/store";

import {
  createEntityNode,
  createStateIdMap,
  createStateNodes,
} from "../factories/node-factories";

import { GraphInstantiationBuilder } from "../services/graph-instantiation-builder";
import { buildEventGraph } from "../services/build-event-graph";

export const useAbstractionInstantiation = () => {
  const { screenToFlowPosition } = useReactFlow();

  const instantiateAbstraction = useCallback(
    async (abstractionId: string, screenPosition: XYPosition) => {
      const state = useStore.getState();
      const abstractions = state.abstractions;
      const abstraction = abstractions.find((a) => a.id === abstractionId);

      if (!abstraction) return;

      const builder = new GraphInstantiationBuilder();
      const entityNodeId = nanoid();
      const flowPosition = screenToFlowPosition(screenPosition);

      const entityNode = createEntityNode(abstraction, entityNodeId, flowPosition);
      const stateNodes = createStateNodes(abstraction, entityNodeId);
      const stateIdMap = createStateIdMap(abstraction, stateNodes);

      builder.addNode(entityNode);
      builder.addNodes(stateNodes);

      for (const event of abstraction.events) {
        buildEventGraph({
          event,
          entityNodeId,
          stateNodes,
          stateIdMap,
          builder,
          abstractions,
          currentAbstractionName: abstraction.name,
        });
      }

      const graph = builder.build();
      if (graph.pendingReferences.length > 0) {
        (entityNode.data as Record<string, unknown>).pendingEventReferences = graph.pendingReferences;
      }

      useStore.setState((prev) => ({
        nodes: graph.nodes.length > 0 ? [...prev.nodes, ...graph.nodes] : prev.nodes,
        edges: graph.edges.length > 0 ? [...prev.edges, ...graph.edges] : prev.edges,
        parameters:
          graph.parameters && graph.parameters.length > 0
            ? [...prev.parameters, ...graph.parameters]
            : prev.parameters,
      }));
    },
    [screenToFlowPosition]
  );

  return { instantiateAbstraction };
};
