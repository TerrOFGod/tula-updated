"use client";

import { memo, useCallback, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { Plus, Library, Trash2, Copy, Edit, GitBranch, Upload } from "lucide-react";
import { useStore } from "@/state/store/store";
import { useRightSidebar } from '@/shared/ui/right-sidebar-provider';
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from '@/shared/ui/sidebar';
import { Button } from '@/shared/ui/button';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Separator } from '@/shared/ui/separator';
import { Card, CardContent } from '@/shared/ui/card';
import { cn } from '@/shared/utils';
const AbstractionEditor = dynamic(
  () => import("./abstraction-editor").then((m) => m.AbstractionEditor),
  { ssr: false }
);
import { useAbstractionInstantiation } from "../hooks/use-abstraction-instantiation";
import { DraggableNode } from "@/entities/node/nodes/components/draggable-node";
import { SubgraphTemplatesSection } from "./subgraph-templates-section";
import { isInsideFlow } from "@/shared/utils/flow-position";
import { useReactFlow } from "@xyflow/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
const AnalyticsSidebar = dynamic(
  () => import("@/widgets/graph-canvas/components/analytics-sidebar").then((m) => m.AnalyticsSidebar),
  { ssr: false }
);
const VcsSidebar = dynamic(
  () => import("@/widgets/graph-canvas/components/vcs-sidebar").then((m) => m.VcsSidebar),
  { ssr: false }
);
import { useLocale } from '@/shared/i18n/locale-context';

export const AbstractionLibrarySidebar = memo(({ graphId }: { graphId?: string | null }) => {
  const { t } = useLocale();
  const abstractions = useStore((state) => state.abstractions);
  const addAbstraction = useStore((state) => state.addAbstraction);
  const updateAbstraction = useStore((state) => state.updateAbstraction);
  const removeAbstraction = useStore((state) => state.removeAbstraction);
  const duplicateAbstraction = useStore((state) => state.duplicateAbstraction);
  const { open } = useRightSidebar();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { screenToFlowPosition } = useReactFlow();
  const { instantiateAbstraction } = useAbstractionInstantiation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const [{ SpecLexer }, { SpecParser }] = await Promise.all([
          import("../services/spec-lexer"),
          import("../services/spec-parser"),
        ]);
        const lexer = new SpecLexer(text);
        const tokens = lexer.tokenize();
        const parser = new SpecParser(tokens);
        const parsedAbstractions = parser.parse();
        
        parsedAbstractions.forEach(abs => {
          const existing = abstractions.find(a => a.name === abs.name);
          if (existing) {
            updateAbstraction(existing.id, abs);
          } else {
            addAbstraction(abs);
          }
        });
        
        // Reset input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } catch (err) {
        console.error("Failed to parse .spec file", err);
        alert("Failed to parse .spec file. Please check the syntax.");
      }
    };
    reader.readAsText(file);
  };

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

              <div className="p-3 flex gap-2">
                <Button
                  onClick={() => {
                    setEditingId(null);
                    setEditorOpen(true);
                  }}
                  className="flex-1 justify-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                  {t("newAbs")}
                </Button>
                <input
                  type="file"
                  accept=".spec"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="flex-none gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                  size="sm"
                  title="Upload .spec"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
              <Separator className="opacity-60" />

              <SidebarContent className="flex-1 overflow-hidden">
                <ScrollArea className="h-[calc(100vh-10rem)]">
                  <SubgraphTemplatesSection />
                  <Separator className="my-2 opacity-60" />
                  <div className="px-3 py-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    {t("availableAbs")}
                  </div>
                  <div className="px-3 pb-3">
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
                  </div>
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
});