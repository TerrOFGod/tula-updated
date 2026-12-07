import { Panel, useReactFlow, XYPosition } from "@xyflow/react";
import { useStore } from "@/state/store/store";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/ui/collapsible';
import { DraggableNode } from "@/entities/node/nodes/components/draggable-node";
import { BadgePlus, ChevronsUpDown } from "lucide-react";
import { cn } from '@/shared/utils';
import { nanoid } from "nanoid/non-secure";
import { StructType } from '@tula/shared-types';
import { Node } from "@xyflow/react";
import { ErasableNodeData } from "@/shared/types/xyflow";
import { memo, useCallback, useMemo, useState } from "react";
import { nodeConfig } from "@/shared/config/node-config";
import { isInsideFlow } from "@/shared/utils/flow-position";
import { Card, CardContent } from '@/shared/ui/card';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Button } from '@/shared/ui/button';

type PoolNode = Node<
  { name?: string; hidden?: boolean } & ErasableNodeData,
  "poolNode"
>;

export const NodeLibraryPanel = memo(function NodeLibraryPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const poolsKey = useStore((state) => {
    if (!isOpen) return "";
    const parts: string[] = [];
    for (let i = 0; i < state.nodes.length; i++) {
      const n = state.nodes[i];
      if (n.type === "poolNode" && !n.data?.hidden) {
        const rawName = (n.data as { name?: string })?.name;
        const name = typeof rawName === "string" && rawName.trim() ? rawName : n.id.slice(0, 6);
        parts.push(`${n.id}:${name}`);
      }
    }
    return parts.join("\0");
  });
  const pools = useMemo(() => {
    if (!poolsKey) return [];
    return poolsKey.split("\0").map((entry) => {
      const sep = entry.indexOf(":");
      return { id: entry.slice(0, sep), name: entry.slice(sep + 1) };
    });
  }, [poolsKey]);

  const { screenToFlowPosition } = useReactFlow();
  const addNodes = useStore((state) => state.addNodes);
  const getNode = useStore((state) => state.getNode);

  const getPoolName = useCallback((pool: PoolNode) => {
    const name = pool.data?.name;
    return typeof name === "string" && name.trim() ? name : pool.id.slice(0, 6);
  }, []);

  const handleDropReference = useCallback(
    (targetNodeId: string, screenPosition: XYPosition) => {
      if (!isInsideFlow(screenPosition)) return;
      const targetNode = getNode(targetNodeId) as PoolNode | undefined;
      if (!targetNode) return;
      const targetNodeName = getPoolName(targetNode);
      const position = screenToFlowPosition(screenPosition);
      const newNode = {
        id: nanoid(),
        type: "referenceNode",
        position,
        data: {
          struct: StructType.Pool,
          targetNodeId,
          targetNodeName: targetNodeName + "*",
          label: targetNodeName + "*",
          name: targetNodeName + "*",
        },
      };
      addNodes(newNode);
    },
    [screenToFlowPosition, addNodes, getNode, getPoolName],
  );

  return (
    <Panel position="top-right" className="z-50 transition-transform duration-500 translate-x-[calc(100%-12px)] hover:translate-x-0 pr-4 mt-16">
      <Card className="w-64 shadow-xl pointer-events-auto">
        <CardContent className="p-0">
          <Collapsible className="p-2" open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full flex-col h-auto py-2 items-start text-left">
                <div className="flex w-full items-center justify-between">
                  <span className="font-semibold">Reference node library</span>
                  <ChevronsUpDown className="h-4 w-4 shrink-0" />
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 whitespace-normal">
                  Узлы ссылающиеся на реальные для удобства составления сложных схем
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="transition-opacity ease-in duration-700">
              <ScrollArea className="h-[30vh] p-2">
                {pools.length === 0 ? (
                  <div className="text-center text-xs text-muted-foreground">
                    No pools available
                  </div>
                ) : (
                  pools.map((pool) => {
                    const poolName = pool.name;
                    return (
                      <DraggableNode
                        key={pool.id}
                        className={cn(
                          "mt-1 flex cursor-grab items-center gap-2 p-2 text-xs font-medium transition-all first:mt-0",
                          nodeConfig["pool"]?.style,
                        )}
                        nodeType="reference"
                        onDrop={(_, screenPos) =>
                          handleDropReference(pool.id, screenPos)
                        }
                        icon={BadgePlus}
                        tooltipLabel={`Reference to ${poolName}`}
                      >
                        <BadgePlus size={16} />
                        <span className="truncate">{poolName}</span>
                      </DraggableNode>
                    );
                  })
                )}
              </ScrollArea>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
    </Panel>
  );
});
