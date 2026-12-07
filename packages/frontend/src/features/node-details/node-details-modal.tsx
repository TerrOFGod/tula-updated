"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Info } from "lucide-react";
import { cn } from '@/shared/utils';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';

import dynamic from "next/dynamic";
import { NodeDetailsAnalytics } from "./components/node-details-analytics";
import { useNodeDetailsPanel } from "./hooks/use-node-details-panel";

const NodeDetailsForm = dynamic(
  () => import("./components/node-details-form").then((m) => m.NodeDetailsForm),
  { ssr: false }
);

const EXIT_ANIMATION_DURATION = 180;

const formatNodeType = (nodeType?: string | null) => {
  if (!nodeType) return "Node";
  const cleaned = nodeType.replace(/Node$/, "").trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "Node";
};

const getNodeDisplayName = (node: { id: string; data?: Record<string, unknown> } | null) => {
  if (!node) return "Node details";
  const name = node.data?.name;
  const label = node.data?.label;
  if (typeof name === "string" && name.trim()) return name.trim();
  if (typeof label === "string" && label.trim()) return label.trim();
  return `Node ${node.id.slice(0, 8)}`;
};

export const NodeDetailsModal = () => {
  const { isOpen, node, nodeType, schema, context, handleChange, closeDetails } = useNodeDetailsPanel();
  const [persistedState, setPersistedState] = useState<{
    node: typeof node;
    schema: typeof schema;
    nodeType: typeof nodeType;
    context: typeof context;
  } | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen && node && schema) {
      setPersistedState({ node, schema, nodeType, context });
      setIsClosing(false);
    }
  }, [isOpen, node, schema, nodeType, context]);

  useEffect(() => {
    if (!isOpen && persistedState) {
      setIsClosing(true);
      const timeout = setTimeout(() => {
        setPersistedState(null);
        setIsClosing(false);
      }, EXIT_ANIMATION_DURATION);
      return () => clearTimeout(timeout);
    }
  }, [isOpen, persistedState]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  const activeNode = node ?? persistedState?.node ?? null;
  const activeSchema = schema ?? persistedState?.schema ?? null;
  const activeContext = context ?? persistedState?.context;
  const activeNodeType = nodeType ?? persistedState?.nodeType ?? null;

  const title = useMemo(() => getNodeDisplayName(activeNode), [activeNode]);
  const typeLabel = useMemo(() => formatNodeType(activeNodeType), [activeNodeType]);

  const handleFormChange = useCallback(
    (path: string, value: unknown) => {
      handleChange(path, value);
      setShowSaved(true);
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => setShowSaved(false), 1200);
    },
    [handleChange]
  );

  const shouldRenderContent = (isOpen || isClosing) && !!activeNode && !!activeSchema;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeDetails()}>
      {shouldRenderContent && (
        <SheetContent
          side="right"
          className="flex h-full flex-col p-0 sm:max-w-none"
          showCloseButton={false}
          style={{
            maxWidth: "40rem",
            width: "40rem",
          }}
        >
          <SheetHeader className="border-b px-6 py-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <SheetTitle className="truncate text-xl font-semibold tracking-tight">
                  Node details
                </SheetTitle>
                <SheetDescription className="mt-1 text-sm text-muted-foreground">
                  Changes are saved automatically.
                </SheetDescription>
              </div>
              <div className="ml-4 flex items-center gap-2">
                <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium">
                  {typeLabel}
                </div>
              </div>
            </div>
          </SheetHeader>

          <Tabs defaultValue="properties" className="flex flex-1 flex-col overflow-hidden">
            <TabsList className="bg-transparent px-5">
              <TabsTrigger value="properties">Properties</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1 h-72">
              <TabsContent value="properties" className="m-0 p-5">
                <Card className="border shadow-sm">
                  <CardHeader>
                    <CardTitle>Node properties</CardTitle>
                    <CardDescription>
                      Configure node behavior and simulation parameters.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {activeSchema && activeNode && (
                      <NodeDetailsForm
                        schema={activeSchema}
                        data={activeNode.data}
                        onChange={handleFormChange}
                        context={activeContext}
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="m-0 p-5">
                <Card className="border shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Info className="h-4 w-4 text-muted-foreground" />
                      <CardTitle>Analytics</CardTitle>
                    </div>
                    <CardDescription>
                      Runtime and simulation metrics for this node.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <NodeDetailsAnalytics />
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </SheetContent>
      )}
    </Sheet>
  );
};