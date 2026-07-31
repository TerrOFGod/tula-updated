import { Edge, Node } from "@xyflow/react";
import { PendingReference } from "../types/instantiation.types";
import { Parameter } from "@tula/shared-types";

export class GraphInstantiationBuilder {
  private nodes: Node[] = [];
  private edges: Edge[] = [];
  private pendingReferences: PendingReference[] = [];
  private parameters: Parameter[] = [];

  addNode(node: Node) {
    this.nodes.push(node);
  }

  addNodes(nodes: Node[]) {
    this.nodes.push(...nodes);
  }

  addEdge(edge: Edge) {
    this.edges.push(edge);
  }

  addParameter(param: Parameter) {
    this.parameters.push(param);
  }

  getParameters(): Parameter[] {
    return this.parameters;
  }

  addPendingReference(ref: PendingReference) {
    this.pendingReferences.push(ref);
  }

  build() {
    return {
      nodes: this.nodes,
      edges: this.edges,
      pendingReferences: this.pendingReferences,
      parameters: this.parameters,
    };
  }
}