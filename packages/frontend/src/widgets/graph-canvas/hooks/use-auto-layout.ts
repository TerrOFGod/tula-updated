import { useCallback } from "react";
import { Node, useReactFlow } from "@xyflow/react";
import { useStore } from "@/state/store/store";

let elkInstancePromise: Promise<any> | null = null;
function getElkInstance() {
  if (!elkInstancePromise) {
    elkInstancePromise = import('elkjs/lib/elk.bundled.js').then((mod) => new mod.default());
  }
  return elkInstancePromise;
}

export const useAutoLayout = () => {
  const { fitView } = useReactFlow();

  const applyLayout = useCallback(async (direction: 'RIGHT' | 'DOWN' = 'RIGHT') => {
    const { nodes, edges, updateNodes } = useStore.getState();

    // Pre-group visible non-group nodes by parentId in O(N)
    const visibleNodeIds = new Set<string>();
    const childrenByParent = new Map<string | undefined, Node[]>();
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.type === 'group' || n.data?.hidden) continue;
      visibleNodeIds.add(n.id);
      const list = childrenByParent.get(n.parentId);
      if (list) list.push(n);
      else childrenByParent.set(n.parentId, [n]);
    }

    const buildHierarchy = (parentId: string | undefined): any[] => {
      const children = childrenByParent.get(parentId) || [];
      return children.map((node) => {
        const nodeChildren = buildHierarchy(node.id);
        const hasChildren = nodeChildren.length > 0;
        return {
          id: node.id,
          width: node.measured?.width ?? node.width ?? 140,
          height: node.measured?.height ?? node.height ?? (hasChildren ? 200 : 88),
          children: hasChildren ? nodeChildren : undefined,
          layoutOptions: hasChildren
            ? {
                'elk.padding': '[top=40,left=20,bottom=20,right=20]',
                'elk.algorithm': 'layered',
                'elk.direction': direction,
              }
            : undefined,
        };
      });
    };

    const elkChildren = buildHierarchy(undefined);

    const elkEdges = edges
      .filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target))
      .map((e) => ({
        id: e.id,
        sources: [e.source],
        targets: [e.target],
      }));

    const graph = {
      id: "root",
      layoutOptions: {
        'elk.algorithm': 'layered',
        'elk.direction': direction,
        'elk.edgeRouting': 'POLYLINE',
        'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
        'elk.spacing.nodeNode': '90',
        'elk.layered.spacing.nodeNodeBetweenLayers': '160',
        'elk.padding': '[top=50,left=50,bottom=50,right=50]',
      },
      children: elkChildren,
      edges: elkEdges,
    };

    try {
      const elk = await getElkInstance();
      const layout = await elk.layout(graph);

      const updates: Array<{ id: string; position: { x: number; y: number } }> = [];
      const extractPositions = (element: any) => {
        if (element.id !== "root") {
          updates.push({
            id: element.id,
            position: { x: element.x || 0, y: element.y || 0 },
          });
        }
        if (element.children) {
          for (let i = 0; i < element.children.length; i++) {
            extractPositions(element.children[i]);
          }
        }
      };

      extractPositions(layout);
      updateNodes(updates);
      requestAnimationFrame(() => {
        fitView({ padding: 0.15, duration: 350 });
      });
    } catch (err) {
      console.error("ELK layout failed", err);
    }
  }, [fitView]);

  return { applyLayout };
};
