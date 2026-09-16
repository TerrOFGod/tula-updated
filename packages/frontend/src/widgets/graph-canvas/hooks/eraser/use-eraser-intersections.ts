import { ErasableNode, ErasableEdge } from "@/shared/types/xyflow";
import { polylineIntersectsRectangle, pathsIntersect } from "@/shared/utils/utils";
import { getEdgePathElements } from "@/infrastructure/adapters/dom.adapter";

type PathPoints = ([number, number] | [number, number, number])[];

export type IntersectionData = {
  id: string;
  type?: string;
  points?: PathPoints;
  rect?: { x: number; y: number; width: number; height: number };
};

const sampleDistance = 150;

export const useEraserIntersections = (
  nodes: ErasableNode[],
  edges: ErasableEdge[],
  getInternalNode: (id: string) => { internals: { positionAbsolute: { x: number; y: number } }; measured: { width?: number; height?: number } } | undefined,
) => {
  const getAllDescendants = (nodeId: string, allNodes: ErasableNode[]): string[] => {
    const children = allNodes.filter((n) => n.parentId === nodeId).map((n) => n.id);
    const descendants = [...children];
    for (const childId of children) {
      descendants.push(...getAllDescendants(childId, allNodes));
    }
    return descendants;
  };

  const collectNodeIntersectionData = (): IntersectionData[] => {
    return nodes.map((node) => {
      const internalNode = getInternalNode(node.id);
      if (!internalNode) return { id: node.id, type: node.type };
      const { x, y } = internalNode.internals.positionAbsolute;
      const { width = 0, height = 0 } = internalNode.measured;
      return {
        id: node.id,
        type: node.type,
        rect: { x, y, width, height },
      };
    });
  };

  const collectEdgeIntersectionData = (): IntersectionData[] => {
    const data: IntersectionData[] = [];
    for (const edge of edges) {
      const paths = getEdgePathElements(edge.id);
      if (!paths || paths.length === 0) continue;
      
      const allPoints: [number, number][] = [];
      for (const path of paths) {
        const length = path.getTotalLength();
        const steps = length / Math.max(10, length / sampleDistance);
        for (let i = 0; i <= length + steps; i += steps) {
          const point = path.getPointAtLength(Math.min(i, length));
          allPoints.push([point.x, point.y]);
        }
      }
      data.push({ id: edge.id, type: edge.type, points: allPoints });
    }
    return data;
  };

  const findIntersectingNodes = (
    flowPoints: [number, number][],
    nodeIntersectionData: IntersectionData[],
  ): Set<string> => {
    const nodesToDelete = new Set<string>();
    for (const nodeInfo of nodeIntersectionData) {
      let intersects = false;
      if (nodeInfo.type === "freehand" && nodeInfo.points) {
        intersects = pathsIntersect(
          flowPoints,
          nodeInfo.points as [number, number][],
          5,
        );
      } else if (nodeInfo.rect) {
        intersects = polylineIntersectsRectangle(flowPoints, nodeInfo.rect);
      }
      if (intersects) {
        nodesToDelete.add(nodeInfo.id);
        const descendants = getAllDescendants(nodeInfo.id, nodes);
        for (const descId of descendants) {
          nodesToDelete.add(descId);
        }
      }
    }
    return nodesToDelete;
  };

  const findIntersectingEdges = (
    flowPoints: [number, number][],
    edgeIntersectionData: IntersectionData[],
    nodesToDeleteIds: Set<string>,
    edgesList: ErasableEdge[],
  ): Set<string> => {
    const edgesToDelete = new Set<string>();
    for (const edge of edgesList) {
      if (nodesToDeleteIds.has(edge.source) || nodesToDeleteIds.has(edge.target)) {
        edgesToDelete.add(edge.id);
      }
    }
    for (const edgeInfo of edgeIntersectionData) {
      if (edgeInfo.points) {
        const intersects = pathsIntersect(
          flowPoints,
          edgeInfo.points as [number, number][],
          5,
        );
        if (intersects) {
          edgesToDelete.add(edgeInfo.id);
        }
      }
    }
    return edgesToDelete;
  };

  return {
    collectNodeIntersectionData,
    collectEdgeIntersectionData,
    findIntersectingNodes,
    findIntersectingEdges,
  };
};