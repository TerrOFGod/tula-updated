import React, { useCallback } from "react";
import { NodeResizer } from "@xyflow/react";
import { useNodeModel } from "../hooks/use-node-model";
import { AnyNode } from "../model/node.types";
import { NodeShell } from "./node-shell";
import { NodeContent } from "./node-content";
import { NodeMenu, useContextMenu } from "./node-menu";
import { useNodeController } from "../hooks/use-node-controller";
import { NodeToolbars } from "./node-toolbars";
import { StructType } from '@tula/shared-types';
import { useStore } from "@/shared/store/store";
import { useNodeEditor } from "@/entities/node/context/node-editor-context";

interface NodeViewProps {
  node: AnyNode;
  selected: boolean;
  children?: React.ReactNode;
  showTargetOverride?: boolean;
  showSourceOverride?: boolean;
}

export const NodeView: React.FC<NodeViewProps> = ({
  node,
  selected,
  children,
  showTargetOverride,
  showSourceOverride,
}) => {
  const model = useNodeModel(node, selected);
  const { handleEdit, handleDelete } = useNodeController(node.id, node.type);
  const menu = useContextMenu();

  const editorContext = useNodeEditor();

  const setNodeName = useStore(
    (state) => state.setNodeName,
  );

  const { struct, styleClasses, sizeStyle, modifierStyle, icon, label, name, infoFields } =
    model;

  const handleNameChange = useCallback(
    (name: string) => {
      if (editorContext) {
        editorContext.updateNodeName(node.id, name);
        return;
      }

      setNodeName(node.id, name);
    },
    [editorContext, node.id, setNodeName],
  );

const showTarget = showTargetOverride ?? (struct !== StructType.Entity);
const showSource = showSourceOverride ?? (struct !== StructType.End && struct !== StructType.Entity);

  const shouldShowLabel = node.type === 'poolNode' || node.type === 'referenceNode';

  return (
    <div onDoubleClick={handleEdit} onContextMenu={menu.open}>
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={40} minHeight={40} />
      <NodeShell
        nodeId={node.id}
        struct={struct}
        styleClasses={styleClasses}
        sizeStyle={sizeStyle}
        modifierStyle={modifierStyle}
        showTarget={showTarget}
        showSource={showSource}
      >
        <NodeContent iconComponent={icon} label={label} hideLabel={!shouldShowLabel}>
          {children}
        </NodeContent>
      </NodeShell>
      <NodeToolbars handleNameChange={handleNameChange} initialName={name} infoFields={infoFields} />
      <NodeMenu
        onEdit={handleEdit}
        onDelete={handleDelete}
        visible={menu.visible}
        position={menu.position}
        menuRef={menu.menuRef}
        onClose={menu.close}
        nodeId={node.id}      />
    </div>
  );
};
