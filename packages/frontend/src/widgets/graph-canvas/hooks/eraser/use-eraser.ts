import { useRef, useCallback } from "react";
import { useReactFlow, useStore as useReactFlowStore, type ReactFlowState } from "@xyflow/react";
import { ErasableNode, ErasableEdge } from "@/shared/types/xyflow";
import { useEraserIntersections, type IntersectionData } from "./use-eraser-intersections";

type TimestampedPoint = {
  point: [number, number];
  clientPoint: [number, number];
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
  
  const markedNodesRef = useRef<Set<string>>(new Set());
  const markedEdgesRef = useRef<Set<string>>(new Set());

  const updateDeletedFlags = useCallback(() => {
    setNodes((prev: ErasableNode[]) =>
      prev.map((node) => ({
        ...node,
        data: { ...node.data, toBeDeleted: markedNodesRef.current.has(node.id) }
      }))
    );
    setEdges((prev: ErasableEdge[]) =>
      prev.map((edge) => ({
        ...edge,
        data: { ...edge.data, toBeDeleted: markedEdgesRef.current.has(edge.id) }
      }))
    );
  }, [setNodes, setEdges]);

  const performDeletion = useCallback(() => {
    const nodesToDelete = nodes.filter((node) => markedNodesRef.current.has(node.id));
    const edgesToDelete = edges.filter((edge) => markedEdgesRef.current.has(edge.id));
    if (nodesToDelete.length || edgesToDelete.length) {
      deleteElements({ nodes: nodesToDelete, edges: edgesToDelete });
    }
  }, [nodes, edges, deleteElements]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
      isDrawing.current = true;
      markedNodesRef.current.clear();
      markedEdgesRef.current.clear();
      trailPoints.current = [{ 
        point: [e.nativeEvent.offsetX, e.nativeEvent.offsetY], 
        clientPoint: [e.clientX, e.clientY],
        timestamp: Date.now() 
      }];
      nodeIntersectionData.current = collectNodeIntersectionData();
      edgeIntersectionData.current = collectEdgeIntersectionData();
    },
    [collectNodeIntersectionData, collectEdgeIntersectionData],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (e.buttons !== 1) return;
      
      const offsetX = e.nativeEvent.offsetX;
      const offsetY = e.nativeEvent.offsetY;
      
      const lastPoint = trailPoints.current[trailPoints.current.length - 1];
      if (lastPoint) {
        const dx = offsetX - lastPoint.point[0];
        const dy = offsetY - lastPoint.point[1];
        if (dx * dx + dy * dy < 16) {
          return;
        }
      }

      trailPoints.current.push({ 
        point: [offsetX, offsetY], 
        clientPoint: [e.clientX, e.clientY],
        timestamp: Date.now() 
      });
      
      if (trailPoints.current.length < 2) return;

      const flowPoints = trailPoints.current.map((tp) => {
        const flowPos = screenToFlowPosition({ x: tp.clientPoint[0], y: tp.clientPoint[1] });
        return [flowPos.x, flowPos.y] as [number, number];
      });

      const intersectingNodes = e.shiftKey 
        ? new Set<string>() 
        : findIntersectingNodes(flowPoints, nodeIntersectionData.current);
      
      const intersectingEdges = findIntersectingEdges(
        flowPoints,
        edgeIntersectionData.current,
        intersectingNodes,
        edges,
      );
      
      let changed = false;
      for (const id of intersectingNodes) {
        if (!markedNodesRef.current.has(id)) {
          markedNodesRef.current.add(id);
          changed = true;
        }
      }
      for (const id of intersectingEdges) {
        if (!markedEdgesRef.current.has(id)) {
          markedEdgesRef.current.add(id);
          changed = true;
        }
      }
      
      if (changed) {
        updateDeletedFlags();
      }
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
    trailPointsRef: trailPoints,
    isDrawingRef: isDrawing,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    resetTrail: useCallback(() => {
      trailPoints.current = [];
      isDrawing.current = false;
      if (markedNodesRef.current.size > 0 || markedEdgesRef.current.size > 0) {
        markedNodesRef.current.clear();
        markedEdgesRef.current.clear();
        updateDeletedFlags();
      }
    }, [updateDeletedFlags]),
  };
};