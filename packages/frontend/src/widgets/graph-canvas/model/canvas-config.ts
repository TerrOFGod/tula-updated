import { Node } from "@xyflow/react";
import { nodeConfig } from "@/shared/config/node-config";
import { markerEnd } from '@/shared/utils';

export const defaultEdgeOptions = {
  type: "positionable-edge",
  style: { stroke: "#000", strokeWidth: 2 },
  markerEnd: { ...markerEnd },
  reconnectable: true,
  data: {
    type: "bezier", // default path style
    positionHandlers: [], // empty list for handlers
    toBeDeleted: false, // optional, but consistent with erasable logic
    value: 1,
  },
};

export const nodeColor = (node: Node) => {
  const type = node.type?.replace(/Node$/, "").toLowerCase();
  if (type && nodeConfig[type]) {
    return nodeConfig[type].color;
  }
  return "#ff0072";
};
