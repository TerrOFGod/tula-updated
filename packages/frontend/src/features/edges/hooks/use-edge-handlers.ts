import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { PositionHandler } from '../model/edge.types';
import { useStore } from '@/state/store/store';

export const useEdgeHandlers = (edgeId: string) => {
  const { screenToFlowPosition } = useReactFlow();
  const setEdges = useStore((s) => s.setEdges);

  const updateEdgeData = useCallback(
    (updates: Record<string, unknown>) => {
      setEdges((edges) =>
        edges.map((e) => (e.id === edgeId ? { ...e, data: { ...e.data, ...updates } } : e))
      );
    },
    [edgeId, setEdges]
  );

  const addHandler = useCallback(
    (event: React.MouseEvent, segmentIndex: number) => {
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers.splice(segmentIndex, 0, { ...pos, active: -1 });
          return {
            ...e,
            data: { ...e.data, positionHandlers: handlers },
          };
        })
      );
    },
    [edgeId, setEdges, screenToFlowPosition]
  );

  const updateHandlerPosition = useCallback(
    (index: number, position: { x: number; y: number }) => {
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers[index] = { ...handlers[index], ...position };
          return {
            ...e,
            data: { ...e.data, positionHandlers: handlers },
          };
        })
      );
    },
    [edgeId, setEdges]
  );

  const setHandlerActive = useCallback(
    (index: number, active: number) => {
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers[index] = { ...handlers[index], active };
          return { ...e, data: { ...e.data, positionHandlers: handlers } };
        })
      );
    },
    [edgeId, setEdges]
  );

  const removeHandler = useCallback(
    (index: number) => {
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers.splice(index, 1);
          return {
            ...e,
            data: { ...e.data, positionHandlers: handlers },
          };
        })
      );
    },
    [edgeId, setEdges]
  );

  const deactivateAllHandlers = useCallback(() => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id !== edgeId) return e;
        const handlers = (e.data?.positionHandlers as PositionHandler[])?.map((h) => ({
          ...h,
          active: -1,
        }));
        return { ...e, data: { ...e.data, positionHandlers: handlers } };
      })
    );
  }, [edgeId, setEdges]);

  const resetHandlers = useCallback(() => {
    setEdges((edges) =>
      edges.map((e) =>
        e.id === edgeId ? { ...e, data: { ...e.data, positionHandlers: [] } } : e
      )
    );
  }, [edgeId, setEdges]);

  const deleteEdge = useCallback(() => {
    useStore.getState().removeEdgesById([edgeId]);
  }, [edgeId]);

  return {
    updateEdgeData,
    addHandler,
    updateHandlerPosition,
    setHandlerActive,
    removeHandler,
    deactivateAllHandlers,
    resetHandlers,
    deleteEdge,
  };
};