import React from 'react';
import { StructType } from '@tula/shared-types';
import { AnyNodeData } from '../model/node.types';
import { EditableNameToolbar } from './editable-name-toolbar';
import { NodeInfoToolbar } from './node-info-toolbar';
import { useStore } from '@/state/store/store';

interface NodeToolbarsProps {
  initialName?: string;
  struct: StructType;
  data: AnyNodeData;
  handleNameChange: (name: string) => void;
}

export const NodeToolbars: React.FC<NodeToolbarsProps> = ({
  handleNameChange,
  initialName,
  struct,
  data,
}) => {
  const isDebugMode = useStore((state) => state.isDebugMode);

  return (
    <>
      <EditableNameToolbar
        onNameChange={handleNameChange}
        initialName={initialName}
        placeholder={struct}
      />
      {isDebugMode && <NodeInfoToolbar struct={struct} data={data} />}
    </>
  );
};
