import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNodeEditor } from "@/entities/node/context/node-editor-context";
import { Edit2, Trash2 } from "lucide-react";

interface NodeMenuProps {
  nodeId: string;
  onEdit: () => void;
  onDelete: () => void;
}

export const useContextMenu = () => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setVisible(false);
      }
    };
    document.addEventListener("pointerdown", handleClickOutside as any, { capture: true });
    return () => document.removeEventListener("pointerdown", handleClickOutside as any, { capture: true });
  }, []);

  const open = (e: React.MouseEvent) => {
    e.preventDefault();
    setPosition({ x: e.clientX, y: e.clientY });
    setVisible(true);
  };

  const close = () => setVisible(false);

  return { visible, position, menuRef, open, close };
};

export const NodeMenu: React.FC<NodeMenuProps & { visible: boolean; position: { x: number; y: number }; menuRef: React.RefObject<HTMLDivElement | null>; onClose: () => void }> = ({
  nodeId,
  onEdit,
  onDelete,
  visible,
  position,
  menuRef,
  onClose,
}) => {
  const editorContext = useNodeEditor();
  
  if (!visible) return null;

  const handleEdit = () => {
    onEdit();
    onClose();
  };

  const handleDelete = () => {
    onDelete();
    onClose();
  };

  const isTemplateEditor =
    editorContext?.isTemplateEditor === true;

  return createPortal(
    <div
      ref={menuRef}
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
      }}
      className="nopan z-[10000] min-w-[160px] bg-white/95 backdrop-blur-md border border-neutral-200/80 rounded-xl shadow-xl p-1.5 flex flex-col gap-1 text-sm font-medium animate-in fade-in zoom-in-95 duration-150"
    >
      {!isTemplateEditor && (
        <button
          onClick={handleEdit}
          className="flex items-center w-full px-2.5 py-2 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 text-neutral-700 transition-colors text-left"
        >
          <Edit2 className="w-4 h-4 mr-2.5" />
          Edit
        </button>
      )}
      <button
        onClick={handleDelete}
        className="flex items-center w-full px-2.5 py-2 rounded-lg hover:bg-red-50 hover:text-red-600 text-neutral-700 transition-colors text-left"
      >
        <Trash2 className="w-4 h-4 mr-2.5" />
        Delete
      </button>
    </div>,
    document.body,
  );
};