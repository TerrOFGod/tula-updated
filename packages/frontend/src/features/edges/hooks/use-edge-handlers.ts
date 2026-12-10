import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { ScopedEdgePathType } from '@tula/shared-types';
import { PositionHandler } from '../model/edge.types';
import { useStore } from '@/state/store/store';

export const useEdgeHandlers = (edgeId: string, scopeKey?: string) => {
  const { screenToFlowPosition } = useReactFlow();
  const setEdges = useStore((s) => s.setEdges);

  const updateEdgeData = useCallback(
    (updates: Record<string, unknown>) => {
      const keys = Object.keys(updates);
      if (scopeKey && keys.length === 1 && keys[0] === 'type' && typeof updates.type === 'string') {
        useStore
          .getState()
          .setScopedEdgePathType(scopeKey, edgeId, updates.type as ScopedEdgePathType);
        return;
      }
      setEdges((edges) =>
        edges.map((e) => (e.id === edgeId ? { ...e, data: { ...e.data, ...updates } } : e))
      );
    },
    [edgeId, scopeKey, setEdges]
  );

  const addHandler = useCallback(
    (event: React.MouseEvent, segmentIndex: number) => {
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      if (scopeKey) {
        useStore.getState().addScopedEdgeWaypoint(scopeKey, edgeId, segmentIndex, pos);
        return;
      }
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
    [edgeId, scopeKey, setEdges, screenToFlowPosition]
  );

  const updateHandlerPosition = useCallback(
    (index: number, position: { x: number; y: number }) => {
      if (scopeKey) {
        useStore.getState().updateScopedEdgeWaypoint(scopeKey, edgeId, index, position);
        return;
      }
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
    [edgeId, scopeKey, setEdges]
  );

  const setHandlerActive = useCallback(
    (index: number, active: number) => {
      if (scopeKey) return;
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers[index] = { ...handlers[index], active };
          return { ...e, data: { ...e.data, positionHandlers: handlers } };
        })
      );
    },
    [edgeId, scopeKey, setEdges]
  );

  const removeHandler = useCallback(
    (index: number) => {
      if (scopeKey) {
        useStore.getState().removeScopedEdgeWaypoint(scopeKey, edgeId, index);
        return;
      }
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
    [edgeId, scopeKey, setEdges]
  );

  const deactivateAllHandlers = useCallback(() => {
    if (scopeKey) return;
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
  }, [edgeId, scopeKey, setEdges]);

  const resetHandlers = useCallback(() => {
    if (scopeKey) {
      useStore.getState().resetScopedEdgeWaypoints(scopeKey, edgeId);
      return;
    }
    setEdges((edges) =>
      edges.map((e) =>
        e.id === edgeId ? { ...e, data: { ...e.data, positionHandlers: [] } } : e
      )
    );
  }, [edgeId, scopeKey, setEdges]);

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