// app/features/templates/components/template-card.tsx

"use client";

import React from "react";
import { DraggableNode } from "@/features/nodes/components/draggable-node";
import { TemplatePreview } from "../model/template.types";
import { cn } from '@/shared/utils';
import { Edit, Copy, Trash2 } from "lucide-react";
import { Button } from '@/shared/ui/button';
import { useStore } from "@/shared/store/store";
import { useTemplateInstantiation } from "../hooks/use-template-instantiation";
import { XYPosition } from "@xyflow/react";
import { isInsideFlow } from "@/shared/utils/flow-position";

interface TemplateCardProps {
  template: TemplatePreview;
  onDragStart?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  className?: string;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onDragStart,
  onEdit,
  onDuplicate,
  onDelete,
  className,
}) => {
  const { instantiateTemplate } = useTemplateInstantiation();

  const handleDrop = async (nodeType: string, screenPosition: XYPosition) => {
    // nodeType is "template" – we ignore it, use the template id from payload
    if (!isInsideFlow(screenPosition)) return;

    const state = useStore.getState();
    const isSimulation = state.selectedTab === "simulation";
    const screenToFlowPosition = isSimulation
      ? state.simulationScreenToFlowPosition
      : state.templateScreenToFlowPosition;

    if (!screenToFlowPosition) {
      console.warn("No screenToFlowPosition available for current canvas");
      return;
    }

    const flowPosition = screenToFlowPosition(screenPosition);
    if (isSimulation) {
      await instantiateTemplate(template.id, flowPosition);
    } else {
      const expandFn = state.templateExpandTemplate;
      if (expandFn) {
        expandFn(template.id, flowPosition);
      } else {
        console.warn("Template expander not available for template canvas");
      }
    }
  };

  return (
    <DraggableNode
      className={cn(
        "bg-white border rounded-md p-2 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing",
        className
      )}
      nodeType="template"
      onDrop={handleDrop}
      tooltipLabel={`Drag to add template: ${template.name}`}
      payload={{ templateId: template.id }}
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center text-blue-700">
          📦
        </div>
        <div className="flex-1">
          <div className="font-medium text-sm">{template.name}</div>
          <div className="text-xs text-gray-500">{template.category}</div>
        </div>
      </div>
      <div className="text-xs text-gray-400 truncate mt-1">{template.description}</div>
      <div className="flex justify-end gap-1 mt-2">
        {onEdit && (
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onEdit}>
            <Edit className="h-3 w-3" />
          </Button>
        )}
        {onDuplicate && (
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onDuplicate}>
            <Copy className="h-3 w-3" />
          </Button>
        )}
        {onDelete && (
          <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={onDelete}>
            <Trash2 className="h-3 w-3" />
          </Button>
        )}
      </div>
    </DraggableNode>
  );
};