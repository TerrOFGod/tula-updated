import { NodeBehaviorEngineContext, NodeBehaviorStrategy } from "./node-behavior.interface";
import { Scope } from "@tula/shared-types";

export const spawnerBehavior: NodeBehaviorStrategy = {
  deposit(context, nodeId, amount, depositContext) {
    if (!depositContext?.sourceNodeId) return;
    
    // The source node (e.g. Hand pool) where the items are stored
    const sourceNode = context.getNode(depositContext.sourceNodeId);
    if (!sourceNode || !sourceNode.data) return;

    if (sourceNode.data.type === "list" && Array.isArray(sourceNode.data.items)) {
      const availableItems = sourceNode.data.items;
      const amountToSpawn = Math.min(amount, availableItems.length);
      
      // Withdraw items from the list
      const itemsToSpawn = availableItems.splice(0, amountToSpawn);
      
      // Update the source node's data items to reflect the removal
      context.commitNodePatch(sourceNode.id, { items: availableItems });

      // Find these items in the graph and update their properties to become visible
      for (const itemId of itemsToSpawn) {
        const itemNode = context.getNode(itemId);
        if (itemNode) {
          const ownerId = sourceNode.data.ownerId; 
          
          context.commitNodePatch(itemId, {
            isHiddenInstance: false, // Make it visible
            scope: Scope.Board,
            ownerId: ownerId ?? undefined
          });
        }
      }
    }
  }
};
