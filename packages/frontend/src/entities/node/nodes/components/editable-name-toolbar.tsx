// In-node zoom-scaled editable label (replaces unscaled NodeToolbar)
import { useEffect, useState } from 'react';

interface EditableNameToolbarProps {
  onNameChange: (name: string) => void;
  initialName?: string;
  placeholder?: string;
}

export const EditableNameToolbar = ({
  onNameChange,
  initialName = '',
  placeholder = '',
}: EditableNameToolbarProps) => {
  const [editingValue, setEditingValue] = useState(initialName);

  useEffect(() => {
    setEditingValue(initialName);
  }, [initialName]);

  return (
    <div className="mt-1 w-full flex justify-center pointer-events-auto">
      <input
        value={editingValue}
        placeholder={placeholder}
        title={editingValue || placeholder}
        onChange={(e) => {
          const next = e.target.value;
          setEditingValue(next);
          onNameChange(next);
        }}
        className="nodrag nopan w-full max-w-[140px] bg-transparent border border-transparent hover:border-slate-300/70 focus:border-indigo-400 focus:bg-white/95 rounded px-1 py-0 text-[11px] font-semibold text-center text-slate-700 placeholder:text-slate-400/80 placeholder:font-normal focus:outline-none truncate"
      />
    </div>
  );
};
