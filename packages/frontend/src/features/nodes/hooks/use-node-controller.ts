import { useCallback } from "react";
import { useNodeDetails } from "../hooks/use-node-details";
import { useStore } from "@/shared/store/store";

export const useNodeController = (nodeId: string, nodeType?: string) => {
  const { openDetails } = useNodeDetails();
  const deleteNode = useStore((state) => state.deleteNode);

  const handleEdit = useCallback(() => {
    const type = nodeType?.replace(/Node$/, "").toLowerCase() || "";
    if (type) openDetails(nodeId, type);
  }, [nodeId, nodeType, openDetails]);

  const handleDelete = useCallback(() => {
    deleteNode(nodeId);
  }, [nodeId, deleteNode]);

  return { handleEdit, handleDelete };
};