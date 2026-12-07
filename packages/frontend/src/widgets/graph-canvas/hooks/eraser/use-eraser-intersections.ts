import { ErasableNode, ErasableEdge } from "@/shared/types/xyflow";
import { polylineIntersectsRectangle, pathsIntersect } from "@/shared/utils/utils";
import { getEdgePathElements } from "@/infrastructure/adapters/dom.adapter";

type PathPoints = ([number, number] | [number, number, number])[];

export type IntersectionData = {
  id: string;
  type?: string;
  points?: PathPoints;
  bounds?: { minX: number; minY: number; maxX: number; maxY: number };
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
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const path of paths) {
        const length = path.getTotalLength();
        const steps = length / Math.max(10, length / sampleDistance);
        for (let i = 0; i <= length + steps; i += steps) {
          const point = path.getPointAtLength(Math.min(i, length));
          allPoints.push([point.x, point.y]);
          if (point.x < minX) minX = point.x;
          if (point.y < minY) minY = point.y;
          if (point.x > maxX) maxX = point.x;
          if (point.y > maxY) maxY = point.y;
        }
      }
      data.push({
        id: edge.id,
        type: edge.type,
        points: allPoints,
        bounds: allPoints.length > 0 ? { minX, minY, maxX, maxY } : undefined,
      });
    }
    return data;
  };

  const findIntersectingNodes = (
    flowPoints: [number, number][],
    nodeIntersectionData: IntersectionData[],
    alreadyMarked?: Set<string>,
  ): Set<string> => {
    const nodesToDelete = new Set<string>();
    for (const nodeInfo of nodeIntersectionData) {
      if (alreadyMarked?.has(nodeInfo.id)) continue;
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
    alreadyMarked?: Set<string>,
  ): Set<string> => {
    const edgesToDelete = new Set<string>();
    for (const edge of edgesList) {
      if (nodesToDeleteIds.has(edge.source) || nodesToDeleteIds.has(edge.target)) {
        edgesToDelete.add(edge.id);
      }
    }
    for (const edgeInfo of edgeIntersectionData) {
      if (alreadyMarked?.has(edgeInfo.id) || edgesToDelete.has(edgeInfo.id)) continue;
      if (edgeInfo.points) {
        const intersects = pathsIntersect(
          flowPoints,
          edgeInfo.points as [number, number][],
          5,
          edgeInfo.bounds,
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