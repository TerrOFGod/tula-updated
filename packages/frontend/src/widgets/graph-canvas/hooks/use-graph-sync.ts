import { useEffect, useRef, useState } from 'react';
import { Node } from '@xyflow/react';
import { useStore } from '@/state/store/store';
import { authenticatedFetch } from '@/infrastructure/api/api-client';
import { topologicalSortNodes } from '@tula/shared-utils';

export function useGraphSync(graphId?: string | null) {
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | ''>('');
  const hydratedSnapshotRef = useRef<{
    nodes: unknown;
    edges: unknown;
    parameters: unknown;
    presentation: unknown;
    subgraphTemplates: unknown;
  } | null>(null);

  useEffect(() => {
    if (!graphId) {
      hydratedSnapshotRef.current = null;
      return;
    }

    const controller = new AbortController();
    hydratedSnapshotRef.current = null;

    const loadGraph = async () => {
      setLoading(true);
      try {
        const res = await authenticatedFetch(`/api/graphs/${graphId}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (res.ok) {
          const data = await res.json();
          if (controller.signal.aborted) return;

          const mappedNodes =
            data.nodes?.map((n: any) => ({
              id: n.nodeId,
              type: n.type,
              parentId: n.data?.__parentId,
              extent: n.data?.__extent,
              data: n.data || {},
              position: n.data?.position || { x: 0, y: 0 },
            })) || [];

          const mappedEdges =
            data.edges?.map((e: any) => ({
              id: e.edgeId,
              source: e.sourceNodeId,
              target: e.targetNodeId,
              data: e.data || {},
            })) || [];

          const sortedNodes = topologicalSortNodes<Node>(mappedNodes);

          const store = useStore.getState();
          const loadedPresentation = data.presentation ?? null;
          const loadedTemplates = Array.isArray(data.subgraphTemplates) ? data.subgraphTemplates : [];
          const initialTabId =
            loadedPresentation?.views?.length > 0 ? loadedPresentation.views[0].id : 'tab_full';

          useStore.setState({
            nodes: sortedNodes,
            edges: mappedEdges,
            ...(Array.isArray(data.parameters) ? { parameters: data.parameters } : {}),
            ...(Array.isArray(data.abstractions) ? { abstractions: data.abstractions } : {}),
            presentation: loadedPresentation,
            subgraphTemplates: loadedTemplates,
            activeTabId: initialTabId,
            breadcrumbGroupIds: [],
          });
          // Recalculate handles once on loaded edges
          store.setEdges(mappedEdges);

          const after = useStore.getState();
          hydratedSnapshotRef.current = {
            nodes: after.nodes,
            edges: after.edges,
            parameters: after.parameters,
            presentation: after.presentation,
            subgraphTemplates: after.subgraphTemplates,
          };
        }
      } catch (e: any) {
        if (e?.name !== 'AbortError') {
          console.error(e);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadGraph();
    return () => {
      controller.abort();
    };
  }, [graphId]);

  useEffect(() => {
    if (!graphId || loading) return;

    let timeout: ReturnType<typeof setTimeout> | null = null;
    let saveController: AbortController | null = null;
    const initial = useStore.getState();
    let prevNodes = initial.nodes;
    let prevEdges = initial.edges;
    let prevParameters = initial.parameters;
    let prevPresentation = initial.presentation;
    let prevTemplates = initial.subgraphTemplates;

    const unsubscribe = useStore.subscribe((state) => {
      if (
        state.nodes === prevNodes &&
        state.edges === prevEdges &&
        state.parameters === prevParameters &&
        state.presentation === prevPresentation &&
        state.subgraphTemplates === prevTemplates
      ) {
        return;
      }

      prevNodes = state.nodes;
      prevEdges = state.edges;
      prevParameters = state.parameters;
      prevPresentation = state.presentation;
      prevTemplates = state.subgraphTemplates;

      const hydrated = hydratedSnapshotRef.current;
      if (
        hydrated &&
        state.nodes === hydrated.nodes &&
        state.edges === hydrated.edges &&
        state.parameters === hydrated.parameters &&
        state.presentation === hydrated.presentation &&
        state.subgraphTemplates === hydrated.subgraphTemplates
      ) {
        return;
      }
      hydratedSnapshotRef.current = null;

      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(async () => {
        if (saveController) saveController.abort();
        saveController = new AbortController();
        const signal = saveController.signal;

        setSaveStatus('saving');
        try {
          const current = useStore.getState();
          const mappedNodes = current.nodes.map((n) => ({
            id: n.id,
            type: n.type,
            data: {
              ...n.data,
              position: n.position,
              __parentId: n.parentId,
              __extent: n.extent,
            },
          }));
          const mappedEdges = current.edges.map((e) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            data: e.data,
          }));
          const res = await authenticatedFetch(`/api/graphs/${graphId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nodes: mappedNodes,
              edges: mappedEdges,
              parameters: current.parameters,
              abstractions: current.abstractions,
              presentation: current.presentation,
              subgraphTemplates: current.subgraphTemplates,
            }),
            signal,
          });
          if (signal.aborted) return;
          setSaveStatus(res.ok ? 'saved' : 'error');
        } catch (e: any) {
          if (e?.name !== 'AbortError') {
            setSaveStatus('error');
          }
        }
      }, 1500);
    });

    return () => {
      unsubscribe();
      if (timeout) clearTimeout(timeout);
      if (saveController) saveController.abort();
    };
  }, [graphId, loading]);

  return { loading, saveStatus };
}
