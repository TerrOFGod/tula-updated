import { Node } from "@xyflow/react";
import { nodeConfig } from "@/shared/config/node-config";
import { markerEnd } from '@/shared/utils';

export const defaultEdgeOptions = {
  type: "positionable-edge",
  style: { stroke: "#475569", strokeWidth: 2 },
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
    case 'source': return '#16a34a'; // emerald-600
    case 'pool': return '#2563eb'; // blue-600
    case 'consumer': return '#ea580c'; // orange-600
    case 'converter': return '#9333ea'; // purple-600
    case 'gate': return '#d97706'; // amber-600
    case 'delay': return '#4f46e5'; // indigo-600
    case 'trigger': return '#0891b2'; // cyan-600
    case 'end': return '#475569'; // slate-600
    case 'entity': return '#059669'; // emerald-600
    case 'state': return '#0284c7'; // sky-600
    case 'event': return '#d97706'; // amber-600
    case 'rule': return '#7c3aed'; // violet-600
    case 'operator': return '#e11d48'; // rose-600
    case 'spawner': return '#c026d3'; // fuchsia-600
    case 'reference': return '#60a5fa'; // blue-400
    case 'subgraph': return '#4f46e5'; // indigo-600
    default: return '#64748b';
  }
};
