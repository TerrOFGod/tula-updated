import { Node, Edge } from "@xyflow/react";

export function recalculateEdgesOptimalHandles(nodes: Node[], edges: Edge[]): Edge[] {
  if (edges.length === 0 || nodes.length === 0) return edges;
  const nodeMap = new Map<string, Node>();
  for (let i = 0; i < nodes.length; i++) {
    nodeMap.set(nodes[i].id, nodes[i]);
  }
  let edgesUpdated = false;
  const newEdges = edges.map(edge => {
    if (edge.source === edge.target) {
      return edge;
    }
    const sourceNode = nodeMap.get(edge.source);
    const targetNode = nodeMap.get(edge.target);
    
    if (sourceNode && targetNode) {
      const sx = sourceNode.position.x + (sourceNode.measured?.width ?? 120) / 2;
      const sy = sourceNode.position.y + (sourceNode.measured?.height ?? 68) / 2;
      const tx = targetNode.position.x + (targetNode.measured?.width ?? 120) / 2;
      const ty = targetNode.position.y + (targetNode.measured?.height ?? 68) / 2;
      const dx = tx - sx;
      const dy = ty - sy;
      
      let sourceHandle = edge.sourceHandle;
      let targetHandle = edge.targetHandle;
      
      if (Math.abs(dx) > Math.abs(dy)) {
        sourceHandle = dx > 0 ? 'right' : 'left';
        targetHandle = dx > 0 ? 'left' : 'right';
      } else {
        sourceHandle = dy > 0 ? 'bottom' : 'top';
        targetHandle = dy > 0 ? 'top' : 'bottom';
      }
      
      if (edge.sourceHandle !== sourceHandle || edge.targetHandle !== targetHandle) {
        edgesUpdated = true;
        return { ...edge, sourceHandle, targetHandle };
      }
    }
    return edge;
  });
  
  return edgesUpdated ? newEdges : edges;
}
