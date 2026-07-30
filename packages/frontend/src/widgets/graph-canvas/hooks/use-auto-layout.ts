import { useCallback } from "react";
import { useStore } from "@/state/store/store";

export const useAutoLayout = () => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const updateNodes = useStore((state) => state.updateNodes);

  const applyLayout = useCallback(async () => {
    // Helper to build hierarchy
    const buildHierarchy = (parentId: string | undefined): any[] => {
      const children = nodes.filter(n => n.parentId === parentId && n.type !== 'group');
      return children.map(node => {
        const nodeChildren = buildHierarchy(node.id);
        const hasChildren = nodeChildren.length > 0;
        return {
          id: node.id,
          width: node.width ?? 180,
          height: node.height ?? (hasChildren ? 200 : 80),
          children: hasChildren ? nodeChildren : undefined,
          layoutOptions: hasChildren ? {
            'elk.padding': '[top=40,left=20,bottom=20,right=20]',
            'elk.algorithm': 'layered',
            'elk.direction': 'RIGHT',
          } : undefined
        };
      });
    };

    const elkChildren = buildHierarchy(undefined);

    const elkEdges = edges.map(e => ({
      id: e.id,
      sources: [e.source],
      targets: [e.target]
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
      
      const extractPositions = (element: any) => {
        if (element.id !== "root") {
          updates.push({
            id: element.id,
            position: { x: element.x || 0, y: element.y || 0 },
            ...(element.width && element.height ? { 
              style: { width: element.width, height: element.height }
            } : {})
          });
        }
        if (element.children) {
          element.children.forEach(extractPositions);
        }
      };

      extractPositions(layout);

      updateNodes(updates);
    } catch (err) {
      console.error("ELK layout failed", err);
    }
  }, [nodes, edges, updateNodes]);

  return { applyLayout };
};
