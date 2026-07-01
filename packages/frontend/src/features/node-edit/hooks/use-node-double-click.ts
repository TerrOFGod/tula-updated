import { useCallback } from 'react';
import { Node } from '@xyflow/react';
import { useNodeDetails } from '@/entities/node/nodes';
import { setConcreteConfigOpen } from '@/shared/concrete-config-guard';

export function useNodeDoubleClick(setConcreteConfigNode: (node: Node | null) => void) {
  const { closeDetails, openDetails } = useNodeDetails();

  return useCallback((event: React.MouseEvent, node: Node) => {
    if (node.type === 'entityNode' && node.data?.templateId) {
      closeDetails(); 
      setConcreteConfigNode(node);
      setConcreteConfigOpen(true);
    } else {
      openDetails(node.id, node.type?.replace(/Node$/, '') || '');
    }
  }, [closeDetails, openDetails, setConcreteConfigNode]);
}
