// app/components/nodes/common/editable-name-toolbar.tsx
import { NodeToolbar, Position } from '@xyflow/react';
import { useEffect, useState } from 'react';

interface EditableNameToolbarProps {
  onNameChange: (name: string) => void;
  initialName?: string;
}

export const EditableNameToolbar = ({onNameChange, initialName = '' }: EditableNameToolbarProps) => {
  const [editingValue, setEditingValue] = useState(initialName);

  useEffect(() => {
    setEditingValue(initialName);
  }, [initialName]);


  return (
    <NodeToolbar isVisible={true} position={Position.Bottom} offset={0} className="nodrag nopan">
      <input
        value={editingValue}
        onChange={(e) => {
          const next = e.target.value;
          setEditingValue(next);
          onNameChange(next);
        }}
        className="bg-transparent border-none text-xs font-bold text-center"
        style={{ minWidth: '100px', width: 'auto' }}
      />
    </NodeToolbar>
  );
};