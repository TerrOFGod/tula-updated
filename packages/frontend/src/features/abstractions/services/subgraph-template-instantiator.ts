import { Edge, Node } from "@xyflow/react";
import { Parameter, SubgraphTemplate } from "@tula/shared-types";
import { instantiateSubgraphTemplate } from "@tula/shared-utils";
import { GraphInstantiationBuilder } from "./graph-instantiation-builder";

export interface BuildSubgraphTemplateInstanceInput {
  template: SubgraphTemplate;
  instancePrefix: string;
  instanceTitle?: string;
  paramValues?: Record<string, number | boolean | string>;
  externalBindings?: Record<string, string>;
  basePosition?: { x: number; y: number };
  existingNodes?: Node[];
  existingParameters?: Parameter[];
}

export function buildSubgraphTemplateInstance(input: BuildSubgraphTemplateInstanceInput) {
  const result = instantiateSubgraphTemplate({
    template: input.template,
    instancePrefix: input.instancePrefix,
    instanceTitle: input.instanceTitle,
    paramValues: input.paramValues,
    externalBindings: input.externalBindings,
    basePosition: input.basePosition,
    existingNodes: input.existingNodes as any,
    existingParameters: input.existingParameters,
  });

  const builder = new GraphInstantiationBuilder();
  builder.addNodes(result.nodes as unknown as Node[]);
  for (let i = 0; i < result.edges.length; i++) {
    builder.addEdge(result.edges[i] as unknown as Edge);
  }
  for (let i = 0; i < result.parameters.length; i++) {
    builder.addParameter(result.parameters[i]);
  }

  const built = builder.build();
  return {
    ...built,
    groups: result.groups,
    nodeRoles: result.nodeRoles,
    viewTab: result.viewTab,
    instanceMeta: result.instanceMeta,
  };
}
