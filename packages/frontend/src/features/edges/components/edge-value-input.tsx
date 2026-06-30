import React from "react";
import { EdgeLabelRenderer } from "@xyflow/react";
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';
import { EdgeSubtype } from '@tula/shared-types';
import { resolveEdgeValue } from '@tula/shared-utils';
import { useStore } from "@/shared/store/store";
import { StructType } from '@tula/shared-types';

interface EdgeValueInputProps {
  x: number;
  y: number;
  subtype: EdgeSubtype;
  data: Record<string, unknown>;
  onUpdate: (updates: Record<string, unknown>) => void;
  sourceNodeId: string;
  edgeId: string;
}

export const EdgeValueInput: React.FC<EdgeValueInputProps> = ({
  x,
  y,
  subtype,
  data,
  onUpdate,
  sourceNodeId,
  edgeId,
}) => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);

  const sourceNode = nodes.find((n) => n.id === sourceNodeId);
  const struct = (sourceNode?.data as { struct?: string })?.struct;
  const isEditable = sourceNode && (
    ["sourceNode", "poolNode", "converterNode", "stateNode", "valueNode"].includes(sourceNode.type ?? "") ||
    ["source", "pool", "converter", "state", "value"].includes(String(struct ?? "").toLowerCase())
  );

  // Do not show the value for Modifier edges
  if (subtype === EdgeSubtype.Modifier) return null;

  const resolvedEdgeValues = useStore((state) => state.resolvedEdgeValues || {});
  const resolvedValue = resolvedEdgeValues[edgeId] ?? resolveEdgeValue({ id: edgeId, source: sourceNodeId, target: "", data }, edges, nodes);

  const renderValueField = () => {
    if (isEditable) {
      return (
        <Input
          type="number"
          min={1}
          value={String(data?.value ?? 1)}
          onChange={(e) => onUpdate({ value: parseFloat(e.target.value) || 1 })}
          className="h-6 w-12 text-center bg-transparent border-transparent focus:border-transparent focus:ring-0 rounded-none font-bold text-sm shadow-none p-0 text-slate-800"
          placeholder="1"
        />
      );
    } else {
      // Display calculated/inherited value as a badge
      return (
        <span
          title="Inherited rate"
          className="flex h-6 items-center justify-center bg-transparent text-sm font-bold text-slate-800 shadow-none px-1"
        >
          {resolvedValue}
        </span>
      );
    }
  };

  const renderSubtypeFields = () => {
    if (subtype === EdgeSubtype.Probabilistic) {
      return (
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-medium text-slate-500">p:</span>
          <Input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={String(data?.probabilityValue ?? 0.5)}
            onChange={(e) => onUpdate({ probabilityValue: parseFloat(e.target.value) || 0 })}
            className="h-6 w-12 text-center bg-transparent border-transparent focus:border-transparent focus:ring-0 shadow-none rounded-none text-xs p-0 text-slate-800"
          />
        </div>
      );
    }

    if (subtype === EdgeSubtype.Conditional) {
      const isCustom = data?.conditionMode === "custom";
      return (
        <div className="flex items-center gap-1">
          {isCustom ? (
            <Input
              value={String(data?.conditionValue ?? "")}
              onChange={(e) => onUpdate({ conditionValue: e.target.value })}
              placeholder="x > 5"
              className="h-6 w-20 text-center bg-transparent border-transparent focus:border-transparent focus:ring-0 shadow-none rounded-none text-xs p-0 text-slate-800"
            />
          ) : (
            <div className="flex items-center">
              <Select
                value={String(data?.conditionOperator ?? "==")}
                onValueChange={(v: string) => onUpdate({ conditionOperator: v })}
              >
                <SelectTrigger className="h-6 w-12 bg-transparent border-transparent focus:ring-0 shadow-none rounded-none text-xs p-0 text-slate-800 font-bold justify-center">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="min-w-[4rem]">
                  {["==", "!=", ">", "<", ">=", "<="].map((op) => (
                    <SelectItem key={op} value={op} className="text-xs">
                      {op}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={String(data?.conditionValue ?? "")}
                onChange={(e) => onUpdate({ conditionValue: e.target.value })}
                className="h-6 w-12 text-center bg-transparent border-transparent focus:border-transparent focus:ring-0 shadow-none rounded-none text-xs p-0 text-slate-800"
              />
            </div>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-6 px-1 text-xs text-slate-400 hover:text-slate-600 hover:bg-transparent"
            onClick={() => onUpdate({ conditionMode: isCustom ? "default" : "custom" })}
          >
            {isCustom ? "↺" : "✏️"}
          </Button>
        </div>
      );
    }
    return null;
  };

  return (
    <EdgeLabelRenderer>
      <div
        style={{
          position: "absolute",
          transform: `translate(-50%, -100%) translate(${x}px,${y}px)`, // Lifted slightly above (-100%)
          pointerEvents: "all",
          zIndex: 1001,
        }}
        className="nodrag nopan flex items-center justify-center gap-1 p-0.5 bg-transparent"
      >
        {renderValueField()}
        {renderSubtypeFields()}
      </div>
    </EdgeLabelRenderer>
  );
};
