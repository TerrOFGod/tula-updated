import { useMemo } from 'react';
import { AnyNode } from '../model/node.types';
import { getExpandedNodeSize } from '../model/node.model';
import { nodeConfig } from '@/shared/config/node-config';
import { StructType } from '@tula/shared-types';
import { Dices } from 'lucide-react';

export const useNodeModel = (node: AnyNode, selected: boolean) => {
  const data = node.data;
  const struct = data.struct;
  const toBeDeleted = Boolean(data.toBeDeleted);
  const isReference = node.type === 'referenceNode' || Boolean(data.isReference);
  const endType = data.endType as string | undefined;
  const gateType = data.gateType as string | undefined;

  const styleClasses = useMemo(() => {
    const key = struct.toLowerCase();
    let base = nodeConfig[key]?.style ?? "bg-white border border-slate-300 text-slate-900 rounded-xl shadow-sm";

    if (isReference) {
      base = "bg-blue-50/70 text-blue-950 hover:bg-blue-100/80 border-2 border-dashed border-blue-400 rounded-xl shadow-sm";
    } else if (struct === StructType.End) {
      if (endType === 'win') {
        base = "bg-emerald-50 text-emerald-950 hover:bg-emerald-100 border-2 border-emerald-500 rounded-xl shadow-sm";
      } else if (endType === 'lose') {
        base = "bg-red-50 text-red-950 hover:bg-red-100 border-2 border-red-400 rounded-xl shadow-sm";
      }
    }

    if (data.deadlocked) {
      base = base.replace(/\bborder-[a-z]+-\d+\b/g, '') + " border-2 border-red-500 ring-2 ring-red-400/60 shadow-[0_0_16px_rgba(239,68,68,0.45)]";
    } else if (data.highlighted) {
      base = base.replace(/\bborder-[a-z]+-\d+\b/g, '') + " border-2 border-teal-500 ring-2 ring-teal-400/60 shadow-[0_0_16px_rgba(20,184,166,0.45)]";
    } else if (selected) {
      base += " ring-2 ring-indigo-600 ring-offset-2 shadow-md";
    }

    if (toBeDeleted) {
      base += " opacity-35 grayscale";
    }

    const isExpandedContainer = Boolean(data.expanded) &&
      (struct === StructType.Entity || struct === StructType.State || struct === StructType.Event || struct === StructType.Rule);

    return `${base} flex flex-col ${isExpandedContainer ? 'items-start justify-start p-3' : 'items-center justify-center p-2'} transition-all duration-200 hover:shadow-md`;
  }, [struct, isReference, endType, data.deadlocked, data.highlighted, data.expanded, selected, toBeDeleted]);

  const icon = useMemo(() => {
    if (struct === StructType.Gate && gateType === 'probabilistic') {
      return Dices;
    }
    return nodeConfig[struct.toLowerCase()]?.icon;
  }, [struct, gateType]);

  const sizeStyle = useMemo(() => getExpandedNodeSize(data), [data]);

  return {
    struct,
    data,
    label: data.visualValue !== undefined ? String(data.visualValue) : (data.label ?? ''),
    name: data.name ?? '',
    toBeDeleted,
    selected,
    isReference,
    clusterColor: (data.clusterColor as string | undefined) || undefined,
    styleClasses,
    icon,
    sizeStyle,
    expanded: data.expanded,
  };
};