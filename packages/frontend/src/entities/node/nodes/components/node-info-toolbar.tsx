// Debug toolbar: computes info fields lazily only when Debug Mode is enabled
import { useMemo } from 'react';
import { NodeToolbar, Position } from '@xyflow/react';
import { StructType } from '@tula/shared-types';
import { AnyNodeData } from '../model/node.types';
import { getNodeInfoFields } from '../model/node.model';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible';

interface NodeInfoToolbarProps {
  struct: StructType;
  data: AnyNodeData;
}

export const NodeInfoToolbar = ({ struct, data }: NodeInfoToolbarProps) => {
  const fields = useMemo(() => getNodeInfoFields(struct, data), [struct, data]);
  if (fields.length === 0) return null;

  return (
    <NodeToolbar isVisible={true} position={Position.Top} offset={10} className="nodrag nopan">
      <div className="bg-gray-800 text-white text-xs rounded-md shadow-md max-w-[300px]">
        {fields.map((field, idx) => {
          if (field.collapsible) {
            return (
              <Collapsible key={field.key} className="bg-[#1e2939] shadow-none border-b border-gray-700 last:border-b-0">
                <CollapsibleTrigger className="bg-[#1e2939] flex items-center text-white justify-between w-full px-3 py-1.5 text-xs font-medium hover:bg-gray-700 transition-colors">{field.key}</CollapsibleTrigger>
                <CollapsibleContent className="px-3 pb-1.5 space-y-0.5 bg-[#1e2939]">
                {field.items.map((item, i) => (
                  <div key={i} className="text-gray-300 text-xs pl-2">
                    • {item}
                  </div>
                ))}
                </CollapsibleContent>
              </Collapsible>
            );
          }
          return (
            <div
              key={idx}
              className="flex justify-between gap-3 px-3 py-1.5 border-b border-gray-700 last:border-b-0"
            >
              <span className="font-medium opacity-80">{field.key}:</span>
              <span>{field.value}</span>
            </div>
          );
        })}
      </div>
    </NodeToolbar>
  );
};
