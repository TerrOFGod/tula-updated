"use client";

import { PanelRightOpen, PanelRightClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function RightSidebarTrigger() {
  const { open, toggle } = useRightSidebar();

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            className="h-9 w-9 rounded-md hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
          >
            <div className={cn(
              "transition-transform duration-300",
              open ? "rotate-0" : "scale-110"
            )}>
              {open ? (
                <PanelRightClose className="h-4.5 w-4.5 text-neutral-600" />
              ) : (
                <PanelRightOpen className="h-4.5 w-4.5 text-neutral-600" />
              )}
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="text-xs">
          <span>{open ? "Hide right panel" : "Show right panel"}</span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
