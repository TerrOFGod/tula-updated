import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNodeEditor } from "@/entities/node/context/node-editor-context";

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
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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
        backgroundColor: "white",
        border: "1px solid #ccc",
        borderRadius: "4px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
        zIndex: 10000,
        pointerEvents: "auto",
      }}
      className="nopan"
    >
      {!isTemplateEditor && (<div onClick={handleEdit} style={{ padding: "4px 8px", cursor: "pointer" }}>
        Edit
      </div>)}
      <div onClick={handleDelete} style={{ padding: "4px 8px", cursor: "pointer" }}>
        Delete
      </div>
    </div>,
    document.body,
  );
};