import { useCallback } from 'react';
import { Node } from '@xyflow/react';
import { useNodeDetails } from '@/entities/node/nodes';
import { setConcreteConfigOpen } from '@/shared/concrete-config-guard';
import { useStore } from '@/state/store/store';
import { SUBGRAPH_NODE_PREFIX } from '@tula/shared-utils';

export function useNodeDoubleClick(setConcreteConfigNode: (node: Node | null) => void) {
  const { closeDetails, openDetails } = useNodeDetails();

  return useCallback((event: React.MouseEvent, node: Node) => {
    if (node.type === 'subgraphNode' || node.id.startsWith(SUBGRAPH_NODE_PREFIX)) {
      const groupId = String(node.data?.groupId || node.id.slice(SUBGRAPH_NODE_PREFIX.length));
      useStore.getState().openGroupTab(groupId, { ephemeral: true });
      return;
    }
    if (node.type === 'entityNode' && node.data?.templateId) {
      closeDetails();
      setConcreteConfigNode(node);
      setConcreteConfigOpen(true);
    } else {
      openDetails(node.id, node.type?.replace(/Node$/, '') || '');
    }
  }, [closeDetails, openDetails, setConcreteConfigNode]);
}
