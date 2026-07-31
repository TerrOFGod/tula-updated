import { StructType } from '@tula/shared-types';
import {
  ArrowLeftRight,
  BadgeMinus,
  BadgePlus,
  Box,
  CheckCheck,
  Dices,
  Hourglass,
  Layers,
  LucideIcon,
  Play,
  Recycle,
  Scale,
  Sigma,
  Webhook,
  Zap,
} from "lucide-react";

export const nodeConfig: Record<string, {
  struct: StructType;
  style: string;
  color: string;
  icon?: LucideIcon; // optional for toolbar icon mapping
}> = {
  source: {
    struct: StructType.Source,
    style: "bg-green-100 text-green-800 hover:bg-green-200 border border-green-300 rounded-md shadow-sm",
    color: "#dcfce7",
    icon: Play,
  },
  pool: {
    struct: StructType.Pool,
    style: "bg-blue-100 text-blue-800 hover:bg-blue-200 border border-blue-300 rounded-md shadow-sm",
    color: "#dbeafe",
    icon: BadgePlus,
  },
  consumer: {
    struct: StructType.Consumer,
    style: "bg-red-100 text-red-800 hover:bg-red-200 border border-red-300 rounded-md shadow-sm",
    color: "#fee2e2",
    icon: BadgeMinus,
  },
  converter: {
    struct: StructType.Converter,
    style: "bg-purple-100 text-purple-800 hover:bg-purple-200 border border-purple-300 rounded-md shadow-sm",
    color: "#f3e8ff",
    icon: Recycle,
  },
  gate: {
    struct: StructType.Gate,
    style: "bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-300 rounded-md shadow-sm",
    color: "#fffbeb",
    icon: ArrowLeftRight,
  },

  delay: {
    struct: StructType.Delay,
    style: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200 border border-indigo-300 rounded-md shadow-sm",
    color: "#e0e7ff",
    icon: Hourglass,
  },
  trigger: {
    struct: StructType.Trigger,
    style: "bg-cyan-100 text-cyan-800 hover:bg-cyan-200 border border-cyan-300 rounded-md shadow-sm",
    color: "#cffafe",
    icon: Webhook,
  },
  end: {
    struct: StructType.End,
    style: "bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-300 rounded-md shadow-sm",
    color: "#f3f4f6",
    icon: CheckCheck,
  },
  entity: {
    struct: StructType.Entity,
    style: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300 rounded-md shadow-sm",
    color: "#d1fae5",
    icon: Box,
  },
  state: {
    struct: StructType.State,
    style: "bg-sky-100 text-sky-800 hover:bg-sky-200 border border-sky-300 rounded-md shadow-sm",
    color: "#e0f2fe",
    icon: Layers,
  },
  event: {
    struct: StructType.Event,
    style: "bg-orange-100 text-orange-800 hover:bg-orange-200 border border-orange-300 rounded-md shadow-sm",
    color: "#fff3e0",
    icon: Zap,
  },
  rule: {
    struct: StructType.Rule,
    style: "bg-violet-100 text-violet-800 hover:bg-violet-200 border border-violet-300 rounded-md shadow-sm",
    color: "#ede9fe",
    icon: Scale,
  },
  operator: {
    struct: StructType.Operator,
    style: "bg-rose-100 text-rose-800 hover:bg-rose-200 border border-rose-300 rounded-md shadow-sm",
    color: "#ffe4e6",
    icon: Sigma,
  },
  spawner: {
    struct: StructType.Spawner,
    style: "bg-fuchsia-100 text-fuchsia-800 hover:bg-fuchsia-200 border border-fuchsia-300 rounded-md shadow-sm",
    color: "#fae8ff",
    icon: Zap,
  },
};

// Helper to get node type from struct (reverse mapping)
export const getNodeTypeFromStruct = (struct: StructType): string | undefined => {
  const entry = Object.entries(nodeConfig).find(([_, v]) => v.struct === struct);
  return entry?.[0];
};
