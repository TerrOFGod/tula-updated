import { Node, Edge } from "@xyflow/react";

export function recalculateEdgesOptimalHandles(nodes: Node[], edges: Edge[]): Edge[] {
  let edgesUpdated = false;
  const newEdges = edges.map(edge => {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);
    
    if (sourceNode && targetNode) {
      const dx = (targetNode.position.x) - (sourceNode.position.x);
      const dy = (targetNode.position.y) - (sourceNode.position.y);
      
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
