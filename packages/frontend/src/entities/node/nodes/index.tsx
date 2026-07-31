import { NodeProps } from '@xyflow/react';
import { AnyNode } from './model/node.types';
import { NodeView } from './components/node-view';
import { ReferenceNodeView } from './components/reference-node-view';
import { SpecNodeView } from './components/spec-node-view';

import React, { memo } from 'react';

// Wrapper passing props as { node, selected }
const wrapNode = (Component: React.ComponentType<{ node: AnyNode; selected: boolean }>) => {
  const Wrapped = memo((props: NodeProps<AnyNode>) => {
    // props contains { id, data, selected, ... } from ReactFlow
    // We need to pass node={props} and selected={props.selected ?? false}
    const node: AnyNode = {
      id: props.id,
      position: { x: props.positionAbsoluteX ?? 0, y: props.positionAbsoluteY ?? 0 },
      data: props.data,
      type: props.type,
      selected: props.selected,
      parentId: props.parentId,
      dragging: props.dragging,
    };
    return <Component node={node} selected={props.selected ?? false} />;
  }, (prevProps, nextProps) => {
    if (prevProps.id !== nextProps.id) return false;
    if (prevProps.selected !== nextProps.selected) return false;
    if (prevProps.type !== nextProps.type) return false;
    if (prevProps.parentId !== nextProps.parentId) return false;
    if (prevProps.dragging !== nextProps.dragging) return false;
    if (prevProps.positionAbsoluteX !== nextProps.positionAbsoluteX) return false;
    if (prevProps.positionAbsoluteY !== nextProps.positionAbsoluteY) return false;

    // Shallow check data object keys to detect any changes
    const prevData = prevProps.data;
    const nextData = nextProps.data;
    if (prevData === nextData) return true;
    if (!prevData || !nextData) return false;

    const keys = new Set([...Object.keys(prevData), ...Object.keys(nextData)]);
    for (const key of keys) {
      if (prevData[key] !== nextData[key]) {
        return false;
      }
    }
    return true;
  });
  Wrapped.displayName = `Wrapped${Component.displayName || Component.name || 'Component'}`;
  return Wrapped;
};

export const nodeTypes = {
  sourceNode: wrapNode(NodeView),
  poolNode: wrapNode(NodeView),
  consumerNode: wrapNode(NodeView),
  converterNode: wrapNode(NodeView),
  gateNode: wrapNode(NodeView),
  delayNode: wrapNode(NodeView),
  triggerNode: wrapNode(NodeView),
  endNode: wrapNode(NodeView),
  entityNode: wrapNode(SpecNodeView),
  stateNode: wrapNode(SpecNodeView),
  eventNode: wrapNode(SpecNodeView),
  ruleNode: wrapNode(SpecNodeView),
  operatorNode: wrapNode(NodeView),
  referenceNode: wrapNode(ReferenceNodeView),
  spawnerNode: wrapNode(NodeView),
};

// Export the components themselves just in case 
export * from './model/node.types';
export * from './hooks/use-node-model';
export * from './hooks/use-node-drag-drop';
export * from './hooks/use-node-details';