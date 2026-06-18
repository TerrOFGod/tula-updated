"use client";

import { PanelRightOpen, PanelRightClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";

export function TemplateSidebarTrigger() {
  const { open, toggle } = useRightSidebar();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggle}
    >
      {open ? (
        <PanelRightClose className="h-4 w-4" />
      ) : (
        <PanelRightOpen className="h-4 w-4" />
      )}
    </Button>
  );
}