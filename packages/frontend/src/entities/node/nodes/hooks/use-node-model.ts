import { useMemo } from 'react';
import { AnyNode, AnyNodeData } from '../model/node.types';
import { getExpandedNodeSize, getNodeInfoFields } from '../model/node.model';
import { nodeConfig } from '@/shared/config/node-config';

export const useNodeModel = (node: AnyNode, selected: boolean) => {
  const data = node.data;
  const struct = data.struct;
  const toBeDeleted = data.toBeDeleted ?? false;

  const styleClasses = useMemo(() => {
    let base = nodeConfig[struct.toLowerCase()].style;
    if (data.deadlocked) {
      base = base.replace(/border-[a-z]+-\d+/, '') + " border-red-500 ring-2 ring-red-400/50 shadow-[0_0_15px_rgba(239,68,68,0.7)]";
    } else if (data.highlighted) {
      base = base.replace(/border-[a-z]+-\d+/, '') + " border-blue-500 ring-2 ring-blue-400/50 shadow-[0_0_15px_rgba(59,130,246,0.7)]";
    }
    return `${base} flex flex-col items-center justify-center p-2 rounded-2xl transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 duration-200`;
  }, [struct, data.deadlocked, data.highlighted]);

  const icon = useMemo(() => nodeConfig[struct.toLowerCase()].icon, [struct]);
  const sizeStyle = useMemo(() => getExpandedNodeSize(data), [data]);

  const modifierStyle = useMemo(() => {
    if (data.clusterColor) {
      return { borderColor: data.clusterColor, borderWidth: '3px' } as React.CSSProperties;
    }
    return {} as React.CSSProperties;
  }, [data.clusterColor]);

  const infoFields = useMemo(() => getNodeInfoFields(struct, data), [struct, data]);

  return {
    struct,
    label: data.visualValue !== undefined ? String(data.visualValue) : (data.label ?? ''),
    name: data.name ?? '',
    toBeDeleted,
    selected,
    styleClasses,
    icon,
    sizeStyle,
    modifierStyle,
    infoFields,
    expanded: data.expanded,
  };
};