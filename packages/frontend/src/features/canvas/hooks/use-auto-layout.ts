import { useCallback } from "react";
import dagre from "dagre";
import { useStore } from "@/shared/store/store";

export const useAutoLayout = () => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const updateNodes = useStore((state) => state.updateNodes);

  const applyLayout = useCallback((direction: "TB" | "LR" = "LR") => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    // Configure the layout algorithm
    dagreGraph.setGraph({ 
      rankdir: direction,
      nodesep: 50,
      edgesep: 10,
      ranksep: 100,
    });

    // We only layout top-level nodes (no parentId)
    const topLevelNodes = nodes.filter(n => !n.parentId);

    // Add nodes to dagre
    topLevelNodes.forEach((node) => {
      // Assuming a default width and height if not provided. React flow node width/height is usually dynamic, 
      // but we can approximate it (150x80) for layouting purposes.
      dagreGraph.setNode(node.id, { 
        width: node.width ?? 180, 
        height: node.height ?? 80 
      });
    });

    // Add edges to dagre (only between top-level nodes)
    const topLevelNodeIds = new Set(topLevelNodes.map(n => n.id));
    edges.forEach((edge) => {
      if (topLevelNodeIds.has(edge.source) && topLevelNodeIds.has(edge.target)) {
        dagreGraph.setEdge(edge.source, edge.target);
      }
    });

    // Calculate layout
    dagre.layout(dagreGraph);

    // Extract new positions
    const updates = topLevelNodes.map((node) => {
      const nodeWithPosition = dagreGraph.node(node.id);
      
      // Dagre returns the center point of the node. 
      // React Flow expects the top-left coordinate.
      return {
        id: node.id,
        position: {
          x: nodeWithPosition.x - (node.width ?? 180) / 2,
          y: nodeWithPosition.y - (node.height ?? 80) / 2,
        }
      };
    });

    // Update nodes in Zustand store
    updateNodes(updates);
  }, [nodes, edges, updateNodes]);

  return { applyLayout };
};
