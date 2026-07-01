import { useCallback } from 'react';
import { useReactFlow, XYPosition } from '@xyflow/react';
import { useStore } from '@/state/store/store';
import { useNodeActions } from './use-node-actions';
import { StructType } from '@tula/shared-types';
import { getFlowElement } from '@/infrastructure/adapters/dom.adapter';

export const useNodeDragDrop = () => {
  const { addNode } = useNodeActions();
  const { screenToFlowPosition } = useReactFlow();

  const handleDrop = useCallback(
    (nodeType: string | StructType, screenPosition: XYPosition) => {
      const flow = getFlowElement();
      const flowRect = flow?.getBoundingClientRect();
      const isInFlow =
        flowRect &&
        screenPosition.x >= flowRect.left &&
        screenPosition.x <= flowRect.right &&
        screenPosition.y >= flowRect.top &&
        screenPosition.y <= flowRect.bottom;

      if (!isInFlow) return;

      const position = screenToFlowPosition(screenPosition);
      let struct: StructType | undefined;
      if (typeof nodeType === 'string') {
        // преобразование типа узла (из toolbar) в StructType
        const mapping: Record<string, StructType> = {
          source: StructType.Source,
          pool: StructType.Pool,
          consumer: StructType.Consumer,
          converter: StructType.Converter,
          gate: StructType.Gate,
          random: StructType.Random,
          delay: StructType.Delay,
          trigger: StructType.Trigger,
          end: StructType.End,
          entity: StructType.Entity,
          state: StructType.State,
          event: StructType.Event,
          rule: StructType.Rule,
          operator: StructType.Operator,
        };
        struct = mapping[nodeType];
      } else {
        struct = nodeType;
      }

      if (struct !== undefined) {
        addNode(struct, position);
      }
    },
    [addNode, screenToFlowPosition]
  );

  return { handleDrop };
};
