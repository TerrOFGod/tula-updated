import React, { useState, useEffect } from "react";
import { NodeResizer, useStore as useReactFlowStore } from "@xyflow/react";
import { NodeView } from "./node-view";
import { useNodeDetails } from "../hooks/use-node-details";
import { AnyNode } from "../model/node.types";
import { StructType } from '@tula/shared-types';
import { useStore } from "@/shared/store/store";
import { useParentBoundingBox } from "../hooks/use-parent-bounding-box";

interface SpecNodeViewProps {
  node: AnyNode;
  selected: boolean;
}

export const SpecNodeView: React.FC<SpecNodeViewProps> = ({ node, selected }) => {
  const { openDetails } = useNodeDetails();
  const { updateNodeData, getNodes, setNodes } = useStore();
  const struct = node.data.struct as StructType;

  // Determine if this node type can be expanded (has internal nodes)
  const isExpandable = [StructType.Entity, StructType.State, StructType.Event, StructType.Rule].includes(struct);
  const isExpanded = node.data.expanded ?? false;

  const handleExpandCollapse = () => {
    if (!isExpandable) return;
    const newExpanded = !isExpanded;
    const allNodes = getNodes();
    const updatedNodes = allNodes.map((n) => {
      if (n.id === node.id) {
        updateNodeData(n.id, { expanded: newExpanded });
        return { ...n, data: { ...n.data, expanded: newExpanded } };
      }
      // If this is an Entity, hide/show child pools
      if (struct === StructType.Entity && n.parentId === node.id) {
        updateNodeData(n.id, { hidden: !newExpanded });
        return { ...n, data: { ...n.data, hidden: !newExpanded } };
      }
      // For State/Event/Rule, we may not have special child hiding logic yet, but we can still toggle a flag.
      // The NodeView can conditionally show children based on expanded.
      return n;
    });
    //setNodes(updatedNodes);
    //updateNodeData(node.id, { expanded: newExpanded });
  };

  const handleEdit = () => {
    const type = node.type?.replace(/Node$/, "").toLowerCase() || "";
    openDetails(node.id, type);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isExpandable) {
      const action = window.confirm("Expand/Collapse? OK for Expand/Collapse, Cancel for Edit");
      if (action) handleExpandCollapse();
      else handleEdit();
    } else {
      handleEdit();
    }
  };

  // Динамический размер родителя
  useParentBoundingBox(node.id, node.data.expanded ?? false, 20);

  return (
    <div onDoubleClick={handleEdit} onContextMenu={handleContextMenu}>
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={40} minHeight={40} />
      <NodeView node={node} selected={selected}>
        {/* Optionally, if we want to render children inside the node when expanded, we could add a custom area */}
      </NodeView>
    </div>
  );
};
