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
  // Map node types to saturated colors for better minimap visibility
  switch (type) {
    case 'source': return '#22c55e'; // green-500
    case 'pool': return '#3b82f6'; // blue-500
    case 'consumer': return '#ef4444'; // red-500
    case 'converter': return '#a855f7'; // purple-500
    case 'gate': return '#f59e0b'; // amber-500
    case 'random': return '#ec4899'; // pink-500
    case 'delay': return '#6366f1'; // indigo-500
    case 'trigger': return '#06b6d4'; // cyan-500
    case 'end': return '#6b7280'; // gray-500
    case 'entity': return '#10b981'; // emerald-500
    case 'state': return '#0ea5e9'; // sky-500
    case 'event': return '#f97316'; // orange-500
    case 'rule': return '#8b5cf6'; // violet-500
    case 'operator': return '#f43f5e'; // rose-500
    default: return '#ff0072';
  }
};
