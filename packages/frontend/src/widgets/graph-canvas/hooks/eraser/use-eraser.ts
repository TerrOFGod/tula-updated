import { useRef, useCallback } from "react";
import { useReactFlow, useStore as useReactFlowStore, type ReactFlowState } from "@xyflow/react";
import { ErasableNode, ErasableEdge } from "@/shared/types/xyflow";
import { useEraserIntersections, type IntersectionData } from "./use-eraser-intersections";

type TimestampedPoint = {
  point: [number, number];
  timestamp: number;
};

const storeSelector = (state: ReactFlowState) => ({
  width: state.width,
  height: state.height,
});

export const useEraser = () => {
  const { width, height } = useReactFlowStore(storeSelector);
  const { screenToFlowPosition, deleteElements, getInternalNode, setNodes, setEdges } =
    useReactFlow<ErasableNode, ErasableEdge>();
    // ✅ Read nodes/edges from the current React Flow instance, not the global store
  const nodes = useReactFlowStore((state) => state.nodes) as ErasableNode[];
  const edges = useReactFlowStore((state) => state.edges) as ErasableEdge[];

  const {
    collectNodeIntersectionData,
    collectEdgeIntersectionData,
    findIntersectingNodes,
    findIntersectingEdges,
  } = useEraserIntersections(nodes, edges, getInternalNode);

  const trailPoints = useRef<TimestampedPoint[]>([]);
  const isDrawing = useRef(false);
  const nodeIntersectionData = useRef<IntersectionData[]>([]);
  const edgeIntersectionData = useRef<IntersectionData[]>([]);

  const updateDeletedFlags = useCallback(
    (nodesToDeleteIds: Set<string>, edgesToDeleteIds: Set<string>) => {
      setNodes((prev: ErasableNode[]) =>
        prev.map((node) =>
          nodesToDeleteIds.has(node.id)
            ? { ...node, data: { ...node.data, toBeDeleted: true } }
            : node,
        ),
      );
      setEdges((prev: ErasableEdge[]) =>
        prev.map((edge) =>
          edgesToDeleteIds.has(edge.id)
            ? { ...edge, data: { ...edge.data, toBeDeleted: true } }
            : edge,
        ),
      );
    },
    [setNodes, setEdges],
  );

  const performDeletion = useCallback(() => {
    const nodesToDelete = nodes.filter((node) => node.data.toBeDeleted);
    const edgesToDelete = edges.filter((edge) => edge.data?.toBeDeleted);
    if (nodesToDelete.length || edgesToDelete.length) {
      deleteElements({ nodes: nodesToDelete, edges: edgesToDelete });
    }
  }, [nodes, edges, deleteElements]);

  const handlePointerDown = useCallback(
    async (e: React.PointerEvent<HTMLCanvasElement>) => {
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
      isDrawing.current = true;
      trailPoints.current = [{ point: [e.pageX, e.pageY], timestamp: Date.now() }];
      nodeIntersectionData.current = collectNodeIntersectionData();
      edgeIntersectionData.current = await collectEdgeIntersectionData();
    },
    [collectNodeIntersectionData, collectEdgeIntersectionData],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (e.buttons !== 1) return;
      trailPoints.current.push({ point: [e.pageX, e.pageY], timestamp: Date.now() });
      const points = trailPoints.current.map((tp) => tp.point);
      if (points.length < 2) return;

      const flowPoints = points.map(([x, y]) => {
        const flowPos = screenToFlowPosition({ x, y });
        return [flowPos.x, flowPos.y] as [number, number];
      });

      const intersectingNodes = findIntersectingNodes(flowPoints, nodeIntersectionData.current);
      const intersectingEdges = findIntersectingEdges(
        flowPoints,
        edgeIntersectionData.current,
        intersectingNodes,
        edges,
      );
      updateDeletedFlags(intersectingNodes, intersectingEdges);
    },
    [screenToFlowPosition, findIntersectingNodes, findIntersectingEdges, edges, updateDeletedFlags],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      (e.target as HTMLCanvasElement).releasePointerCapture(e.pointerId);
      performDeletion();
      trailPoints.current = [];
      isDrawing.current = false;
    },
    [performDeletion],
  );

  return {
    width,
    height,
    trailPoints: trailPoints.current,
    isDrawing: isDrawing.current,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    resetTrail: () => {
      trailPoints.current = [];
      isDrawing.current = false;
    },
  };
};