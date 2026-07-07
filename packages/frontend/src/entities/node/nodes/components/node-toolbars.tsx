import React from 'react';
import { EditableNameToolbar } from './editable-name-toolbar';
import { NodeInfoToolbar } from './node-info-toolbar';
import { InfoField } from '@/entities/node/node-info-fields';
import { useStore } from '@/state/store/store';

interface NodeToolbarsProps {
  initialName?: string;
  infoFields: InfoField[];
  handleNameChange: (name: string) => void;
}

export const NodeToolbars: React.FC<NodeToolbarsProps> = ({ handleNameChange, initialName, infoFields }) => {
  const isDebugMode = useStore((state) => state.isDebugMode);

  return (
    <>
      <EditableNameToolbar onNameChange={handleNameChange} initialName={initialName} />
      {isDebugMode && <NodeInfoToolbar fields={infoFields} />}
    </>
  );
};