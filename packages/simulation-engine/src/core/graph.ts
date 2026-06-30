import * as SimTypes from "./types";

// lib/simulation/core/graph.ts
export interface SimGraph {
  nodes: Map<SimTypes.NodeId, SimTypes.SimNode>;
  edges: Map<SimTypes.EdgeId, SimTypes.SimEdge>;
  outgoing: Map<SimTypes.NodeId, SimTypes.EdgeId[]>;
  incoming: Map<SimTypes.NodeId, SimTypes.EdgeId[]>;
}

export function buildGraph(nodes: SimTypes.SimNode[], edges: SimTypes.SimEdge[]): SimGraph {
  const g: SimGraph = {
    nodes: new Map(),
    edges: new Map(),
    outgoing: new Map(),
    incoming: new Map(),
  };
  nodes.forEach(n => {
    g.nodes.set(n.id, n);
    g.outgoing.set(n.id, []);
    g.incoming.set(n.id, []);
  });
  edges.forEach(e => {
    g.edges.set(e.id, e);
    g.outgoing.get(e.source)?.push(e.id);
    g.incoming.get(e.target)?.push(e.id);
  });
  return g;
}