import { NodeProps } from '@xyflow/react';
import { AnyNode } from './model/node.types';
import { NodeView } from './components/node-view';
import { ReferenceNodeView } from './components/reference-node-view';
import { SpecNodeView } from './components/spec-node-view';
import { SubgraphContainerNode } from './components/subgraph-container-node';

import React, { memo } from 'react';

const ZERO_POS = { x: 0, y: 0 };

// Wrapper passing props as { node, selected }
const wrapNode = (Component: React.ComponentType<{ node: AnyNode; selected: boolean }>) => {
  const Wrapped = memo((props: NodeProps<AnyNode>) => {
    const node: AnyNode = {
      id: props.id,
      position: ZERO_POS,
      data: props.data,
      type: props.type,
      selected: props.selected,
      parentId: props.parentId,
    };
    return <Component node={node} selected={props.selected ?? false} />;
  }, (prevProps, nextProps) => {
    if (prevProps.id !== nextProps.id) return false;
    if (prevProps.selected !== nextProps.selected) return false;
    if (prevProps.type !== nextProps.type) return false;
    if (prevProps.parentId !== nextProps.parentId) return false;

    const prevData = prevProps.data;
    const nextData = nextProps.data;
    if (prevData === nextData) return true;
    if (!prevData || !nextData) return false;

    const prevKeys = Object.keys(prevData);
    const nextKeys = Object.keys(nextData);
    if (prevKeys.length !== nextKeys.length) return false;
    for (let i = 0; i < prevKeys.length; i++) {
      const key = prevKeys[i];
      if (!Object.prototype.hasOwnProperty.call(nextData, key)) return false;
      if (prevData[key] !== nextData[key]) return false;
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
  subgraphNode: wrapNode(SubgraphContainerNode),
};

// Export the components themselves just in case 
export * from './model/node.types';
export * from './hooks/use-node-model';
export * from './hooks/use-node-drag-drop';
export * from './hooks/use-node-details';