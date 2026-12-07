import React from "react";
import { Package, PackageOpen } from "lucide-react";
import { NodeResizer } from "@xyflow/react";
import { NodeView } from "./node-view";
import { AnyNode } from "../model/node.types";
import { StructType } from '@tula/shared-types';
import { useStore } from "@/state/store/store";
import { useParentBoundingBox } from "../hooks/use-parent-bounding-box";
import { SpecCodeViewer } from "@/features/abstractions/components/spec-code-viewer";


interface SpecNodeViewProps {
  node: AnyNode;
  selected: boolean;
}

export const SpecNodeView: React.FC<SpecNodeViewProps> = ({ node, selected }) => {
  const struct = node.data.struct as StructType;
  const templateId = node.data?.templateId as string | undefined;
  const abstraction = useStore((s) =>
    templateId ? s.abstractions.find((a) => a.id === templateId) : undefined
  );

  // Determine if this node type can be expanded (has internal nodes)
  const isExpandable = [StructType.Entity, StructType.State, StructType.Event, StructType.Rule].includes(struct);
  const isExpanded = node.data.expanded ?? false;

  const handleExpandCollapse = () => {
    if (!isExpandable) return;
    const newExpanded = !isExpanded;

    const { getNodes, updateNodesData } = useStore.getState();
    const allNodes = getNodes();
    const updates: Array<{ nodeId: string; newData: Record<string, unknown> }> = [
      { nodeId: node.id, newData: { expanded: newExpanded } }
    ];
    
    const toggleDescendants = (parentId: string, hide: boolean) => {
      const children = allNodes.filter(n => n.parentId === parentId);
      children.forEach(c => {
        updates.push({ nodeId: c.id, newData: { hidden: hide } });
        
        // If we are hiding, all descendants are hidden.
        // If we are showing, we only show descendants if this child is itself expanded.
        const cExpanded = c.data?.expanded ?? false;
        const shouldHideDescendants = hide || !cExpanded;
        toggleDescendants(c.id, shouldHideDescendants);
      });
    };
    
    toggleDescendants(node.id, !newExpanded);
    updateNodesData(updates);
  };

  // Динамический размер родителя
  useParentBoundingBox(node.id, node.data.expanded ?? false, 20);

  return (
    <div className="relative">
      {isExpandable && (
        <button
          className="absolute -top-2 -left-2 z-50 bg-emerald-100 hover:bg-emerald-500 text-emerald-600 hover:text-white border border-emerald-200 rounded-full p-1 cursor-pointer transition-all shadow-sm"
          onClick={(e) => {
            e.stopPropagation();
            handleExpandCollapse();
          }}
          title={isExpanded ? "Collapse" : "Expand"}
        >
          {isExpanded ? <PackageOpen className="w-3 h-3" /> : <Package className="w-3 h-3" />}
        </button>
      )}
      {selected && abstraction && (
        <SpecCodeViewer abstraction={abstraction} />
      )}
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={40} minHeight={40} />
      <NodeView node={node} selected={selected}>
        {/* Optionally, if we want to render children inside the node when expanded, we could add a custom area */}
      </NodeView>
    </div>
  );
};
