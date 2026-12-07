import * as SimTypes from "./types";

// lib/simulation/core/graph.ts
export interface SimGraph {
  nodes: Map<SimTypes.NodeId, SimTypes.SimNode>;
  edges: Map<SimTypes.EdgeId, SimTypes.SimEdge>;
  outgoing: Map<SimTypes.NodeId, SimTypes.EdgeId[]>;
  incoming: Map<SimTypes.NodeId, SimTypes.EdgeId[]>;
  outgoingEdges: Map<SimTypes.NodeId, SimTypes.SimEdge[]>;
  incomingEdges: Map<SimTypes.NodeId, SimTypes.SimEdge[]>;
}

export function buildGraph(nodes: SimTypes.SimNode[], edges: SimTypes.SimEdge[]): SimGraph {
  const g: SimGraph = {
    nodes: new Map(),
    edges: new Map(),
    outgoing: new Map(),
    incoming: new Map(),
    outgoingEdges: new Map(),
    incomingEdges: new Map(),
  };
  nodes.forEach(n => {
    g.nodes.set(n.id, n);
    g.outgoing.set(n.id, []);
    g.incoming.set(n.id, []);
    g.outgoingEdges.set(n.id, []);
    g.incomingEdges.set(n.id, []);
  });
  edges.forEach(e => {
    g.edges.set(e.id, e);
    g.outgoing.get(e.source)?.push(e.id);
    g.incoming.get(e.target)?.push(e.id);
    g.outgoingEdges.get(e.source)?.push(e);
    g.incomingEdges.get(e.target)?.push(e);
  });
  return g;
}