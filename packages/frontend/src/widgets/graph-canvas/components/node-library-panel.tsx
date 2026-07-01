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
import { useCallback } from "react";
import { nodeConfig } from "@/shared/config/node-config";
import { isInsideFlow } from "@/shared/utils/flow-position";
import { Card, CardContent } from '@/shared/ui/card';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Button } from '@/shared/ui/button';

type PoolNode = Node<
  { name?: string; hidden?: boolean } & ErasableNodeData,
  "poolNode"
>;

export const NodeLibraryPanel = () => {
  const nodes = useStore((state) => state.nodes);
  const { screenToFlowPosition } = useReactFlow();
  const addNodes = useStore((state) => state.addNodes);
  const getNode = useStore((state) => state.getNode);

  const pools = nodes.filter(
    (n): n is PoolNode => n.type === "poolNode" && !n.data?.hidden,
  );

  const getPoolName = (pool: PoolNode) => {
    const name = pool.data?.name;
    return typeof name === "string" && name.trim() ? name : pool.id.slice(0, 6);
  };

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
    <Panel position="top-right" className="!right-4 !top-20">
      <Card className="w-64 shadow-xl">
        <CardContent className="p-0">
          <Collapsible className="p-2">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full">
                <span>Pool Library</span>
                <ChevronsUpDown />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="transition-opacity ease-in duration-700">
              <ScrollArea className="max-h-[200px] p-2">
                {pools.length === 0 ? (
                  <div className="text-center text-xs text-muted-foreground">
                    No pools available
                  </div>
                ) : (
                  pools.map((pool) => {
                    const poolName = getPoolName(pool);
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
};
