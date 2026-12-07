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
  const targetNodeName = (node.data.targetNodeName as string) || 'Ref';
  const modifiedNode = {
    ...node,
    data: {
      ...node.data,
      struct: StructType.Pool,
      isReference: true,
      label: node.data.label || `Ref: ${targetNodeName}`,
      name: targetNodeName,
    },
  };
  return (
    <div>
      <NodeResizer color="#3b82f6" isVisible={selected} minWidth={45} minHeight={45} />
      <NodeView node={modifiedNode} selected={selected} />
    </div>
  );
};
