// Можно переиспользовать существующий хук из shared/hooks/node-details/use-node-details.ts
// Или сделать фасад:
import { useNodeDetails as useNodeDetailsStore } from '@/shared/hooks/node-details/use-node-details';

export const useNodeDetails = () => {
  const { openDetails, closeDetails, isOpen, nodeId, nodeType } = useNodeDetailsStore();
  return { openDetails, closeDetails, isOpen, nodeId, nodeType };
};