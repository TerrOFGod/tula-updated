// app/components/nodes/common/node-info-toolbar.tsx
import { NodeToolbar, Position } from '@xyflow/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { InfoField } from '@/entities/node/node-info-fields';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible';

interface NodeInfoToolbarProps {
  fields: InfoField[];
}

export const NodeInfoToolbar = ({ fields }: NodeInfoToolbarProps) => {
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