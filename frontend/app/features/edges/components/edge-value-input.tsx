import React from "react";
import { EdgeLabelRenderer } from "@xyflow/react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { EdgeSubtype, resolveEdgeValue } from "shared";
import { useStore } from "@/app/store/store";
import { StructType } from "shared";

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
          className="h-7 w-14 text-center border-slate-200 focus:border-blue-500 rounded font-semibold text-xs focus:ring-1 focus:ring-blue-500"
          placeholder="Rate"
        />
      );
    } else {
      // Display calculated/inherited value as a badge
      return (
        <span
          title="Inherited rate"
          className="flex h-7 items-center justify-center rounded bg-slate-50 border border-slate-200 px-2 text-xs font-semibold text-slate-600 shadow-sm"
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
          <span className="text-[10px] font-medium text-slate-400">p:</span>
          <Input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={String(data?.probabilityValue ?? 0.5)}
            onChange={(e) => onUpdate({ probabilityValue: parseFloat(e.target.value) || 0 })}
            className="h-7 w-14 text-center border-slate-200 rounded text-xs"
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
              placeholder="e.g., x > 5"
              className="h-7 w-28 text-center border-slate-200 rounded text-xs"
            />
          ) : (
            <div className="flex items-center">
              <Select
                value={String(data?.conditionOperator ?? "==")}
                onValueChange={(v: string) => onUpdate({ conditionOperator: v })}
              >
                <SelectTrigger className="h-7 w-14 rounded-r-none border-slate-200 text-xs">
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
                className="h-7 w-16 rounded-l-none border-l-0 border-slate-200 text-center text-xs"
              />
            </div>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-1.5 text-xs text-slate-400 hover:text-slate-600"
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
          transform: `translate(-50%, -50%) translate(${x}px,${y}px)`,
          pointerEvents: "all",
          zIndex: 1001,
        }}
        className="nodrag nopan flex items-center gap-1.5 bg-white/95 backdrop-blur-sm p-1 rounded-md border border-slate-200/90 shadow-sm shadow-slate-100/50"
      >
        {renderValueField()}
        {renderSubtypeFields()}
      </div>
    </EdgeLabelRenderer>
  );
};
