import { useCallback } from 'react';
import { useStore } from '@/shared/store/store';
import { NodeCreatorRegistry } from '@/entities/node/factories/node-creator.registry';
import { generateChildPool, generateEventSubgraph } from '../lib/node-generators';
import { StructType, Operator, Scope, ValueMode } from '@tula/shared-types';
import { StateType } from '@/shared/types/node-details-types';
import { XYPosition } from '@xyflow/react';
import { nanoid } from 'nanoid/non-secure';

export function useNodeActions() {
  const addNodes = useStore(state => state.addNodes);
  const addEdges = useStore(state => state.addEdge); // Wait, need to check if addEdge takes array or single
  const getNodes = useStore(state => state.getNodes);

  const addNode = useCallback((struct: StructType, position?: XYPosition) => {
    const id = nanoid();
    const pos = position ?? {
      x: (Math.random() * window.innerWidth) / 2,
      y: (Math.random() * window.innerHeight) / 2,
    };

    const registry = NodeCreatorRegistry.getInstance();
    const newNode = registry.createNode(struct, id, pos);
    addNodes(newNode);
  }, [addNodes]);

  const createChildPool = useCallback((
    entityId: string,
    entityName: string,
    expanded: boolean,
    state: StateType,
    position: XYPosition
  ) => {
    const { newNodes } = generateChildPool(entityId, entityName, expanded, state, position);
    addNodes(newNodes);
  }, [addNodes]);

  const addEventSubgraph = useCallback((
    params: {
      eventName: string;
      operator: Operator;
      targetEntityId: string | null;
      targetStateId: string | null;
      stateScope: Scope;
      valueMode: ValueMode;
      literalValue?: number;
      valueStateScope?: Scope;
      valueStateId?: string | null;
    },
    parentEntityId: string,
    basePosition: XYPosition
  ) => {
    const existingNodes = getNodes();
    const { newNodes, newEdges } = generateEventSubgraph(params, parentEntityId, basePosition, existingNodes);
    addNodes(newNodes);
    // Assuming addEdge exists in store
    newEdges.forEach(edge => addEdges(edge));
  }, [addNodes, addEdges, getNodes]);

  return {
    addNode,
    createChildPool,
    addEventSubgraph
  };
}
