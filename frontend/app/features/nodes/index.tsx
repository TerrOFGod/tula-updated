import { NodeProps } from '@xyflow/react';
import { AnyNode } from './model/node.types';
import { NodeView } from './components/node-view';
import { ReferenceNodeView } from './components/reference-node-view';
import { SpecNodeView } from './components/spec-node-view';

// Обёртка, передающая props как { node, selected }
const wrapNode = (Component: React.ComponentType<{ node: AnyNode; selected: boolean }>) => {
  const Wrapped = (props: NodeProps<AnyNode>) => {
    // props содержит { id, data, selected, ... } от ReactFlow
    // Нам нужно передать node={props} и selected={props.selected ?? false}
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
  };
  Wrapped.displayName = `Wrapped${Component.displayName || Component.name || 'Component'}`;
  return Wrapped;
};

export const nodeTypes = {
  sourceNode: wrapNode(NodeView),
  poolNode: wrapNode(NodeView),
  consumerNode: wrapNode(NodeView),
  converterNode: wrapNode(NodeView),
  gateNode: wrapNode(NodeView),
  randomNode: wrapNode(NodeView),
  delayNode: wrapNode(NodeView),
  triggerNode: wrapNode(NodeView),
  endNode: wrapNode(NodeView),
  entityNode: wrapNode(SpecNodeView),
  stateNode: wrapNode(SpecNodeView),
  eventNode: wrapNode(SpecNodeView),
  ruleNode: wrapNode(SpecNodeView),
  operatorNode: wrapNode(NodeView),
  referenceNode: wrapNode(ReferenceNodeView),
};

// Экспортируем также сами компоненты на случай, если нужно 
export * from './model/node.types';
export * from './hooks/use-node-model';
export * from './hooks/use-node-drag-drop';
export * from './hooks/use-node-details';