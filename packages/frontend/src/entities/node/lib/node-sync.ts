import { Node } from '@xyflow/react';

/**
 * Synchronizes pool-specific fields (label, value, initialValue).
 * Ensures consistency when one of the fields is updated.
 */
export function syncPoolData(node: Node, newData: Record<string, unknown>): Record<string, unknown> {
  const isPool = node.type === "poolNode" || node.data?.struct === "pool";
  const syncedData = { ...newData };
  
  if (isPool) {
    if (syncedData.value !== undefined) {
      syncedData.label = String(syncedData.value);
    } else if (syncedData.initialValue !== undefined) {
      syncedData.value = syncedData.initialValue;
      syncedData.label = String(syncedData.initialValue);
    } else if (syncedData.label !== undefined) {
      const num = Number(syncedData.label);
      if (!isNaN(num)) {
        syncedData.value = num;
      }
    }
  }

  return syncedData;
}
