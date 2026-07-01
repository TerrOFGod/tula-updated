import React from 'react';
import { NodeResizer } from '@xyflow/react';
import { NodeView } from './node-view';
import { AnyNode } from '../model/node.types';
import { StructType } from '@tula/shared-types';

interface ReferenceNodeViewProps {
  node: AnyNode;
  selected: boolean;
}

export const ReferenceNodeView: React.FC<ReferenceNodeViewProps> = ({ node, selected }) => {
  // Приводим data к ReferenceNodeData
  const targetNodeName = node.data.targetNodeName as string || 'Ref';
  const modifiedNode = {
    ...node,
    data: {
      ...node.data,
      struct: StructType.Pool,
      label: node.data.label || `Ref: ${targetNodeName}`,
      name: targetNodeName,
    },
  };
  return (
    <div className="opacity-60">
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={45} minHeight={45} />
      <NodeView node={modifiedNode} selected={selected} />
    </div>
  );
};
