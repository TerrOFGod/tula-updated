"use client";

import { useCallback, useState } from "react";
import { Plus, Library, Trash2, Copy, Edit, GitBranch } from "lucide-react";
import { useStore } from "@/app/store/store";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AbstractionEditor } from "./abstraction-editor";
import { useAbstractionInstantiation } from "../hooks/use-abstraction-instantiation";
import { DraggableNode } from "@/app/features/nodes/components/draggable-node";
import { isInsideFlow } from "@shared-utils/flow-position";
import { useReactFlow } from "@xyflow/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnalyticsSidebar } from "@/app/features/canvas/components/analytics-sidebar";
import { VcsSidebar } from "@/app/features/canvas/components/vcs-sidebar";
import { useLocale } from "@/lib/i18n/locale-context";

export const AbstractionLibrarySidebar = ({ graphId }: { graphId?: string | null }) => {
  const { t } = useLocale();
  const abstractions = useStore((state) => state.abstractions);
  const removeAbstraction = useStore((state) => state.removeAbstraction);
  const duplicateAbstraction = useStore((state) => state.duplicateAbstraction);
  const { open } = useRightSidebar();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { screenToFlowPosition } = useReactFlow();
  const { instantiateAbstraction } = useAbstractionInstantiation();

  const handleDrop = useCallback(
    async (abstractionId: string, screenPosition: { x: number; y: number }) => {
      if (!isInsideFlow(screenPosition)) return;
      const flowPosition = screenToFlowPosition(screenPosition);
      await instantiateAbstraction(abstractionId, flowPosition);
    },
    [instantiateAbstraction, screenToFlowPosition]
  );

  return (
    <>
      <div
        className={cn(
          "border-l bg-background transition-all duration-300 overflow-hidden z-10",
          open ? "w-96" : "w-0"
        )}
      >
        <div className="w-96 h-full flex flex-col">
          <Tabs defaultValue="abstractions" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid grid-cols-3 p-1 bg-neutral-50/70 rounded-none border-b border-neutral-200/60 sticky top-0 z-40">
              <TabsTrigger value="abstractions" className="text-xs py-2 font-medium tracking-wide transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">{t("sidebarLib")}</TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs py-2 font-medium tracking-wide transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">{t("sidebarAnal")}</TabsTrigger>
              <TabsTrigger value="vcs" className="text-xs py-2 font-medium tracking-wide transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm flex items-center gap-1.5"><GitBranch className="h-3 w-3" />VCS</TabsTrigger>
            </TabsList>
            
            <TabsContent value="abstractions" className="flex-1 flex flex-col overflow-hidden m-0">
              <SidebarHeader className="border-b px-3 py-3 bg-neutral-50/30">
                <div className="flex items-center gap-2">
                  <Library className="h-4 w-4 text-indigo-600" />
                  <div className="text-sm font-semibold text-neutral-800">{t("libTitle")}</div>
                </div>
              </SidebarHeader>

              <div className="p-3">
                <Button
                  onClick={() => {
                    setEditingId(null);
                    setEditorOpen(true);
                  }}
                  className="w-full justify-start gap-2 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                  {t("newAbs")}
                </Button>
              </div>
              <Separator className="opacity-60" />

              <SidebarContent className="flex-1 overflow-hidden">
                <div className="px-3 py-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  {t("availableAbs")}
                </div>
                <ScrollArea className="h-[calc(100vh-10rem)] px-3 pb-3">
                  {abstractions.length === 0 ? (
                    <div className="rounded-md border border-dashed p-3 text-xs text-muted-foreground text-center">
                      {t("noAbs")}
                    </div>
                  ) : (
                    <SidebarMenu className="space-y-2">
                      {abstractions.map((abs) => (
                        <SidebarMenuItem key={abs.id} className="animate-fade-in-up">
                          <Card className="shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 border-neutral-200/80">
                            <CardContent className="p-3">
                              <div className="flex items-center justify-between">
                                <div className="font-semibold text-sm text-neutral-800 truncate">{abs.name}</div>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 hover:bg-neutral-100 hover:text-indigo-600 transition-colors"
                                    onClick={() => {
                                      setEditingId(abs.id);
                                      setEditorOpen(true);
                                    }}
                                  >
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 hover:bg-neutral-100 hover:text-emerald-600 transition-colors"
                                    onClick={() => duplicateAbstraction(abs.id)}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                    onClick={() => removeAbstraction(abs.id)}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                              <div className="text-xs text-neutral-500 truncate mt-1">
                                {abs.description || t("noDesc")}
                              </div>
                              <DraggableNode
                                nodeType="abstraction"
                                className="mt-2.5 w-full text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 rounded-lg py-2 text-center font-semibold border border-indigo-100/50 transition-all cursor-grab active:cursor-grabbing select-none"
                                onDrop={(_, pos) => handleDrop(abs.id, pos)}
                                tooltipLabel={`${t("dragToInst")} ${abs.name}`}
                                payload={{ abstractionId: abs.id }}
                              >
                                {t("dragToCanvas")}
                              </DraggableNode>
                            </CardContent>
                          </Card>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  )}
                </ScrollArea>
              </SidebarContent>
            </TabsContent>

            <TabsContent value="analytics" className="flex-1 flex flex-col overflow-hidden m-0">
              <AnalyticsSidebar />
            </TabsContent>

            <TabsContent value="vcs" className="flex-1 flex flex-col overflow-hidden m-0">
              <VcsSidebar graphId={graphId} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      {editorOpen && (
        <AbstractionEditor abstractionId={editingId} onClose={() => setEditorOpen(false)} />
      )}
    </>
  );
};