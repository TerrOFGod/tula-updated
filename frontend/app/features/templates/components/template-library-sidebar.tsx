"use client";

import { useCallback } from "react";
import { Plus, Library, PanelRightClose, PanelRightOpen } from "lucide-react";
import { useTemplateLibrary } from "../hooks/use-template-library";
import { TemplateCard } from "./template-card";
import { useStore } from "@/app/store/store";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarProvider,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";
import { cn } from "@/lib/utils";

export const TemplateLibrarySidebar = () => {
  const { previews, duplicateTemplate, removeTemplate, openTemplateEditor } = useTemplateLibrary();
  const { open, toggle } = useRightSidebar();
  const setSelectedTab = useStore((state) => state.setSelectedTab);

  const handleNewTemplate = useCallback(() => {
    openTemplateEditor(null);
    setSelectedTab("templates");
  }, [openTemplateEditor, setSelectedTab]);

  const handleEdit = useCallback(
    (templateId: string) => {
      openTemplateEditor(templateId);
      setSelectedTab("templates");
    },
    [openTemplateEditor, setSelectedTab],
  );

  return (
    <>

      {/* Сам сайдбар – обычный блок в потоке, анимируем ширину */}
      <div
        className={cn(
          "border-l bg-background transition-all duration-300 overflow-hidden",
          open ? "w-96" : "w-0"
        )}
      >
        <div className="w-96 h-full flex flex-col">
          <div className="border-b px-3 py-3">
            <div className="flex items-center gap-2">
              <Library className="h-4 w-4" />
              <div className="text-sm font-semibold">Template Library</div>
            </div>
          </div>

          <div className="p-3">
            <Button onClick={handleNewTemplate} className="w-full justify-start gap-2" size="sm">
              <Plus className="h-4 w-4" />
              New Template
            </Button>
          </div>
          <Separator />

          <div className="flex-1 overflow-hidden">
            <div className="px-3 py-2 text-xs font-medium text-muted-foreground">
              Available templates
            </div>
            <ScrollArea className="h-[calc(100vh-10rem)] px-3 pb-3">
              {previews.length === 0 ? (
                <div className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                  No templates yet.
                </div>
              ) : (
                previews.map((preview) => (
                  <TemplateCard
                    key={preview.id}
                    template={preview}
                    onEdit={() => handleEdit(preview.id)}
                    onDuplicate={() => duplicateTemplate(preview.id)}
                    onDelete={() => removeTemplate(preview.id)}
                  />
                ))
              )}
            </ScrollArea>
          </div>
        </div>
      </div>
    </>
  );
};