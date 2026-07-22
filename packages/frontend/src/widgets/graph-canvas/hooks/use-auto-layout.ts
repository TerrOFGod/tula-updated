import { useCallback } from "react";
import { useStore } from "@/state/store/store";
import { authenticatedFetch } from "@/infrastructure/api/api-client";

export const useAutoLayout = () => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const updateNodes = useStore((state) => state.updateNodes);

  const applyLayout = useCallback(async () => {
    const topLevelNodes = nodes.filter(n => !n.parentId && n.type !== 'group');
    
    const elkEdges = edges.map(e => ({
      id: e.id,
      sources: [e.source],
      targets: [e.target]
    }));

    const elkChildren = topLevelNodes.map(node => ({
      id: node.id,
      width: node.width ?? 180,
      height: node.height ?? 80,
    }));

    const graph = {
      id: "root",
      layoutOptions: { 
        'elk.algorithm': 'layered',
        'elk.direction': 'RIGHT',
        'elk.edgeRouting': 'POLYLINE',
        'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
        'elk.spacing.nodeNode': '60',
        'elk.layered.spacing.nodeNodeBetweenLayers': '120',
        'elk.padding': '[top=50,left=50,bottom=50,right=50]'
      },
      children: elkChildren,
      edges: elkEdges
    };

    try {
      const ELK = (await import('elkjs/lib/elk.bundled.js')).default;
      const elk = new ELK();
      const layout = await elk.layout(graph);

      const updates: any[] = [];
      
      layout.children?.forEach(child => {
        updates.push({
          id: child.id,
          position: { x: child.x || 0, y: child.y || 0 }
        });
      });

      updateNodes(updates);
    } catch (err) {
      console.error("ELK layout failed", err);
    }
  }, [nodes, edges, updateNodes]);

  return { applyLayout };
};
