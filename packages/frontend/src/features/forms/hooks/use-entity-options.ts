// app/features/forms/hooks/use-entity-options.ts
import { useMemo } from 'react';
import { useStore } from '@/shared/store/store';

interface NodeWithStates {
  id: string;
  type?: string;
  data?: {
    name?: string;
    states?: Array<{ id: string; name?: string }>;
  };
}

export function useEntityOptions(currentEntityId?: string | null) {
  const nodes = useStore((state) => state.nodes);
  
  const entityOptions = useMemo(() => {
    const entities = nodes
      .filter((n) => n.type === 'entityNode')
      .map((n) => ({ value: n.id, label: n.data?.name || n.id }));
    
    return [
      { value: '__self__', label: 'Self' },
      ...entities.filter((e) => e.value !== currentEntityId),
    ];
  }, [nodes, currentEntityId]);
  
  return entityOptions;
}

export function useStateOptions(entityId: string | null | undefined, nodes: NodeWithStates[]) {
  return useMemo(() => {
    if (!entityId || entityId === '__self__') {
      // Для Self нужно получить текущую entity из контекста
      return [];
    }
    const entity = nodes.find((n) => n.id === entityId && n.type === 'entityNode');
    const states = entity?.data?.states ?? [];
    return states.map((s) => ({ value: s.id, label: s.name || s.id }));
  }, [entityId, nodes]);
}