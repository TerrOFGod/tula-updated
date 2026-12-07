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
  const abstractions = useStore((state) => state.abstractions);
  const addNodes = useStore((state) => state.addNodes);
  const addEdges = useStore((state) => state.addEdges);
  const updateNodeData = useStore((state) => state.updateNodeData);
  const addParameters = useStore((state) => state.addParameters);

  const { screenToFlowPosition } =
    useReactFlow();

  const instantiateAbstraction =
    useCallback(
      async (
        abstractionId: string,
        screenPosition: XYPosition,
      ) => {
        const abstraction =
          abstractions.find(
            (a) => a.id === abstractionId,
          );

        if (!abstraction) {
          return;
        }

        const builder =
          new GraphInstantiationBuilder();

        const entityNodeId = nanoid();

        const flowPosition =
          screenToFlowPosition(
            screenPosition,
          );

        const entityNode =
          createEntityNode(
            abstraction,
            entityNodeId,
            flowPosition,
          );

        const stateNodes =
          createStateNodes(
            abstraction,
            entityNodeId,
          );

        const stateIdMap =
          createStateIdMap(
            abstraction,
            stateNodes,
          );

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

        addNodes(graph.nodes);
        addEdges(graph.edges);
        if (graph.parameters) {
          addParameters(graph.parameters);
        }

        if (
          graph.pendingReferences.length > 0
        ) {
          updateNodeData(entityNodeId, {
            pendingEventReferences:
              graph.pendingReferences,
          });
        }
      },
      [
        abstractions,
        addNodes,
        addEdges,
        addParameters,
        updateNodeData,
        screenToFlowPosition,
      ],
    );

  return {
    instantiateAbstraction,
  };
};