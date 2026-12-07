import { StructType } from '@tula/shared-types';
import {
  ArrowDownToLine,
  Bell,
  Box,
  Database,
  Flag,
  GitFork,
  Hourglass,
  Layers,
  LucideIcon,
  Play,
  RefreshCw,
  Scale,
  Sigma,
  Sparkles,
  Zap,
} from "lucide-react";

export const nodeConfig: Record<string, {
  struct: StructType;
  style: string;
  color: string;
  accentColor: string;
  icon?: LucideIcon;
}> = {
  source: {
    struct: StructType.Source,
    style: "bg-emerald-50/95 text-emerald-950 hover:bg-emerald-100/90 border border-emerald-400 rounded-xl shadow-sm",
    color: "#dcfce7",
    accentColor: "#16a34a",
    icon: Play,
  },
  pool: {
    struct: StructType.Pool,
    style: "bg-blue-50/95 text-blue-950 hover:bg-blue-100/90 border border-blue-400 rounded-xl shadow-sm",
    color: "#dbeafe",
    accentColor: "#2563eb",
    icon: Database,
  },
  consumer: {
    struct: StructType.Consumer,
    style: "bg-orange-50/95 text-orange-950 hover:bg-orange-100/90 border border-orange-400 rounded-xl shadow-sm",
    color: "#ffedd5",
    accentColor: "#ea580c",
    icon: ArrowDownToLine,
  },
  converter: {
    struct: StructType.Converter,
    style: "bg-purple-50/95 text-purple-950 hover:bg-purple-100/90 border border-purple-400 rounded-xl shadow-sm",
    color: "#f3e8ff",
    accentColor: "#9333ea",
    icon: RefreshCw,
  },
  gate: {
    struct: StructType.Gate,
    style: "bg-amber-50/95 text-amber-950 hover:bg-amber-100/90 border border-amber-400 rounded-lg shadow-sm",
    color: "#fef3c7",
    accentColor: "#d97706",
    icon: GitFork,
  },
  delay: {
    struct: StructType.Delay,
    style: "bg-indigo-50/95 text-indigo-950 hover:bg-indigo-100/90 border border-indigo-400 rounded-3xl shadow-sm",
    color: "#e0e7ff",
    accentColor: "#4f46e5",
    icon: Hourglass,
  },
  trigger: {
    struct: StructType.Trigger,
    style: "bg-cyan-50/95 text-cyan-950 hover:bg-cyan-100/90 border border-dashed border-cyan-500 rounded-2xl shadow-sm",
    color: "#cffafe",
    accentColor: "#0891b2",
    icon: Zap,
  },
  end: {
    struct: StructType.End,
    style: "bg-slate-100 text-slate-900 hover:bg-slate-200/80 border-2 border-slate-500 rounded-xl shadow-sm",
    color: "#f1f5f9",
    accentColor: "#475569",
    icon: Flag,
  },
  entity: {
    struct: StructType.Entity,
    style: "bg-emerald-50/95 text-emerald-950 hover:bg-emerald-100/90 border border-emerald-400 rounded-xl shadow-sm",
    color: "#d1fae5",
    accentColor: "#059669",
    icon: Box,
  },
  state: {
    struct: StructType.State,
    style: "bg-sky-50/95 text-sky-950 hover:bg-sky-100/90 border border-sky-400 rounded-xl shadow-sm",
    color: "#e0f2fe",
    accentColor: "#0284c7",
    icon: Layers,
  },
  event: {
    struct: StructType.Event,
    style: "bg-amber-50/95 text-amber-950 hover:bg-amber-100/90 border border-amber-400 rounded-xl shadow-sm",
    color: "#fef3c7",
    accentColor: "#d97706",
    icon: Bell,
  },
  rule: {
    struct: StructType.Rule,
    style: "bg-violet-50/95 text-violet-950 hover:bg-violet-100/90 border border-violet-400 rounded-xl shadow-sm",
    color: "#ede9fe",
    accentColor: "#7c3aed",
    icon: Scale,
  },
  operator: {
    struct: StructType.Operator,
    style: "bg-rose-50/95 text-rose-950 hover:bg-rose-100/90 border border-rose-400 rounded-xl shadow-sm",
    color: "#ffe4e6",
    accentColor: "#e11d48",
    icon: Sigma,
  },
  spawner: {
    struct: StructType.Spawner,
    style: "bg-fuchsia-50/95 text-fuchsia-950 hover:bg-fuchsia-100/90 border border-fuchsia-400 rounded-xl shadow-sm",
    color: "#fae8ff",
    accentColor: "#c026d3",
    icon: Sparkles,
  },
};

// Helper to get node type from struct (reverse mapping)
export const getNodeTypeFromStruct = (struct: StructType): string | undefined => {
  const entry = Object.entries(nodeConfig).find(([_, v]) => v.struct === struct);
  return entry?.[0];
};
