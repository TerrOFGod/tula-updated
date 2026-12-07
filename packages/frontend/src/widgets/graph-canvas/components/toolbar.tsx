import { XYPosition } from "@xyflow/react";
import { memo, useCallback } from "react";
import { DraggableNode } from "@/entities/node/nodes/components/draggable-node";

import { cn } from '@/shared/utils';
import { useStore } from "@/state/store/store";
import { nodeConfig } from "@/shared/config/node-config";
import { isInsideFlow } from "@/shared/utils/flow-position";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
} from '@/shared/ui/sidebar';

const NODE_CATEGORIES: Record<string, string[]> = {
  Economy: [
    "source",
    "pool",
    "consumer",
    "converter",
    "gate",
    "delay",
    "trigger",
    "end",
  ],
  "Logic & Spec": ["entity", "state", "event", "rule", "operator"],
};

export const Toolbar = memo(function Toolbar() {
  const handleNodeDrop = useCallback(
    (nodeTypeKey: string, screenPosition: XYPosition) => {
      const state = useStore.getState();

      const screenToFlowPosition = state.simulationScreenToFlowPosition;
      const addNode = state.simulationAddNode;

      if (!screenToFlowPosition || !addNode) {
        console.warn(`Missing simulation functions`);
        return;
      }

      if (!isInsideFlow(screenPosition)) return;

      const position = screenToFlowPosition(screenPosition);
      const struct = nodeConfig[nodeTypeKey]?.struct;
      if (struct !== undefined && addNode) {
        addNode(struct, position);
      }
    },
    []
  );

  

  return (
    <Sidebar collapsible="icon" className="border-r border-neutral-200 bg-neutral-50/50 shadow-sm">
      <SidebarContent className="flex flex-col items-center py-4">
        {Object.entries(NODE_CATEGORIES).map(([category, types]) => (
          <SidebarGroup key={category} className="w-full px-0 flex flex-col items-center">
            <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2 select-none">
              {category}
            </SidebarGroupLabel>
            <SidebarGroupContent className="w-full flex flex-col items-center">
              <SidebarMenu className="flex flex-col items-center gap-2">
                {types.map((type) => (
                  <SidebarMenuItem key={type} className="flex justify-center w-full">
                    <DraggableNode
                      key={type}
                      className={cn(
                        "flex items-center justify-center h-10 w-10 rounded-xl border transition-all duration-200 hover:scale-108 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] active:scale-95 cursor-grab",
                        nodeConfig[type].style,
                      )}
                      nodeType={type}
                      onDrop={handleNodeDrop}
                      icon={nodeConfig[type]?.icon}
                      tooltipLabel={
                        type.charAt(0).toUpperCase() + type.slice(1)
                      }
                    />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
});