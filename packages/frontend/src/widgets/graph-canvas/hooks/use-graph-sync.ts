import { useEffect, useState } from 'react';
import { useStore } from '@/state/store/store';
import { authenticatedFetch } from '@/infrastructure/api/api-client';

export function useGraphSync(graphId?: string | null) {
  const setNodes = useStore((s) => s.setNodes);
  const setEdges = useStore((s) => s.setEdges);
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const parameters = useStore((s) => s.parameters);
  const setParameters = useStore((s) => s.setParameters);
  
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | ''>('');

  useEffect(() => {
    if (!graphId) return;
    const loadGraph = async () => {
      setLoading(true);
      try {
        const res = await authenticatedFetch(`/api/graphs/${graphId}`);
        if (res.ok) {
          const data = await res.json();
          const mappedNodes = data.nodes?.map((n: any) => ({
            id: n.nodeId,
            type: n.type,
            data: n.data || {},
            position: n.data?.position || { x: 0, y: 0 }
          })) || [];
          
          const mappedEdges = data.edges?.map((e: any) => ({
            id: e.edgeId,
            source: e.sourceNodeId,
            target: e.targetNodeId,
            data: e.data || {}
          })) || [];

          setNodes(mappedNodes);
          setEdges(mappedEdges);
          if (Array.isArray(data.parameters)) {
            setParameters(data.parameters);
          }
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    loadGraph();
  }, [graphId, setNodes, setEdges]);

  useEffect(() => {
    if (!graphId || loading) return;

    const timeout = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        const mappedNodes = nodes.map(n => ({ id: n.id, type: n.type, data: { ...n.data, position: n.position } }));
        const mappedEdges = edges.map(e => ({ id: e.id, source: e.source, target: e.target, data: e.data }));
        const res = await authenticatedFetch(`/api/graphs/${graphId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nodes: mappedNodes, edges: mappedEdges, parameters })
        });
        if (res.ok) {
          setSaveStatus('saved');
        } else {
          setSaveStatus('error');
        }
      } catch (e) {
        setSaveStatus('error');
      }
    }, 1500);

    return () => clearTimeout(timeout);
  }, [nodes, edges, parameters, graphId, loading]);

  return { loading, saveStatus };
}
