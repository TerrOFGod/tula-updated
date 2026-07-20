import React, { useState } from "react";
import { EdgeLabelRenderer } from "@xyflow/react";
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { Button } from '@/shared/ui/button';
import { EdgeSubtype, Parameter } from '@tula/shared-types';
import { resolveEdgeValue } from '@tula/shared-utils';
import { useStore } from "@/state/store/store";

interface EdgeValueInputProps {
  x: number;
  y: number;
  subtype: EdgeSubtype;
  data: Record<string, unknown>;
  onUpdate: (updates: Record<string, unknown>) => void;
  sourceNodeId: string;
  edgeId: string;
  getPointAtProgress?: (progress: number) => { x: number; y: number };
}

export const EdgeValueInput: React.FC<EdgeValueInputProps> = ({
  x,
  y,
  subtype,
  data,
  onUpdate,
  sourceNodeId,
  edgeId,
  getPointAtProgress,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const parameters = useStore((state) => state.parameters);
  const showParamNames = useStore((state) => state.showParamNames);
  const resolvedEdgeValues = useStore((state) => state.resolvedEdgeValues || {});

  const sourceNode = nodes.find((n) => n.id === sourceNodeId);
  const struct = (sourceNode?.data as { struct?: string })?.struct;
  const isEditable = sourceNode && (
    ["sourceNode", "poolNode", "converterNode", "stateNode", "valueNode", "gateNode", "triggerNode"].includes(sourceNode.type ?? "") ||
    ["source", "pool", "converter", "state", "value", "gate", "trigger"].includes(String(struct ?? "").toLowerCase())
  );

  // Modifiers don't have these inputs
  if (subtype === EdgeSubtype.Modifier) return null;

  const isTrigger = data?.edgeBlock === "trigger" || struct?.toLowerCase() === "trigger";

  const formatParam = (p: Parameter) => {
    if (showParamNames) return p.name;
    if (p.type === 'static') return String(p.value);
    if (p.type === 'bound') {
      const targetPool = nodes.find(n => n.id === p.targetPoolId);
      return (targetPool?.data?.name as string) || (targetPool?.data?.label as string) || "UnknownPool";
    }
    return `{${p.formula || 'fx'}}`;
  };

  const getDisplayExpression = (expr: string) => {
    if (showParamNames) return expr;
    let res = expr;
    const sortedParams = [...parameters].sort((a, b) => b.name.length - a.name.length);
    sortedParams.forEach(p => {
      const regex = new RegExp(`\\b${p.name}\\b`, 'g');
      res = res.replace(regex, String(formatParam(p)));
    });
    return res;
  };

  const badgeText = (() => {
    const displayAmount = getDisplayExpression(String(data?.value ?? 1));
    const displayProb = getDisplayExpression(String(data?.probabilityValue ?? (data?.probability ?? 0.5)));

    if (subtype === EdgeSubtype.Probabilistic) {
      if (isTrigger) return `p=${displayProb}`;
      return `p[${displayAmount}]=${displayProb}`;
    }

    if (subtype === EdgeSubtype.Conditional) {
      const isCustom = data?.conditionMode === "custom";
      const op = String(data?.conditionOperator ?? "==");
      const condVal = String(data?.conditionValue ?? "");
      const displayCond = getDisplayExpression(condVal);
      const condText = isCustom ? displayCond : `${op} ${displayCond || '?'}`;
      if (isTrigger) return `fx(${condText})`;
      return `fx(${condText})=${displayAmount}`;
    }

    // Default edge
    if (isTrigger) return null; // No badge for default trigger
    return `${displayAmount}`;
  })();

  let angle = 0;
  if (getPointAtProgress) {
    const p1 = getPointAtProgress(0.49);
    const p2 = getPointAtProgress(0.51);
    angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
    if (angle > 90 || angle < -90) {
      angle += 180;
    }
  }

  const handleInsertParam = (field: string, paramName: string, append = false) => {
    const current = String(data?.[field] ?? "").trim();
    onUpdate({ [field]: append && current ? `${current} ${paramName}` : paramName });
  };

  const renderParamSelector = (field: string, append = false) => {
    if (parameters.length === 0) return null;
    return (
      <Select value="" onValueChange={(v) => handleInsertParam(field, v, append)}>
        <SelectTrigger className="h-6 w-24 text-[10px] bg-slate-50 border-dashed shrink-0">
          <SelectValue placeholder="Param..." />
        </SelectTrigger>
        <SelectContent className="z-[1005]">
          {parameters.map(p => (
            <SelectItem key={p.id} value={p.name} className="text-[10px]">
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

  return (
    <EdgeLabelRenderer>
      <div
        style={{
          position: "absolute",
          transform: `translate(-50%, -100%) translate(${x}px,${y}px)`,
          pointerEvents: "all",
          zIndex: 1001,
        }}
        className="nodrag nopan flex items-center justify-center p-0.5 bg-transparent group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div style={{ transform: `rotate(${isHovered ? 0 : angle}deg)` }} className="transition-transform duration-300 ease-in-out">
          {badgeText && <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={`h-6 px-2 text-[10px] font-mono rounded-full border-neutral-300 shadow-sm ${isEditable ? 'bg-white/90 hover:bg-neutral-50 cursor-pointer' : 'bg-neutral-100 cursor-default'} text-slate-700`}>
                {badgeText}
              </Button>
            </PopoverTrigger>
            {isEditable && (
              <PopoverContent className="w-72 p-3 bg-white shadow-xl rounded-xl z-[1002]" align="center" side="top">
                <div className="flex flex-col gap-4">

                  {/* Condition Block */}
                  {subtype === EdgeSubtype.Conditional && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">Condition</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-[10px] text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                          onClick={() => onUpdate({ conditionMode: data?.conditionMode === "custom" ? "default" : "custom" })}
                        >
                          {data?.conditionMode === "custom" ? "Expression" : "Operator"}
                        </Button>
                      </div>
                      {data?.conditionMode === "custom" ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={String(data?.conditionValue ?? "")}
                            onChange={(e) => onUpdate({ conditionValue: e.target.value })}
                            placeholder="e.g. x > 5"
                            className="h-8 text-xs font-mono flex-1"
                          />
                          {renderParamSelector("conditionValue", true)}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Select
                            value={String(data?.conditionOperator ?? "==")}
                            onValueChange={(v: string) => onUpdate({ conditionOperator: v })}
                          >
                            <SelectTrigger className="h-8 w-16 text-xs font-bold justify-center shrink-0">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="min-w-[4rem] z-[1005]">
                              {["==", "!=", ">", "<", ">=", "<="].map((o) => (
                                <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            value={String(data?.conditionValue ?? "")}
                            onChange={(e) => onUpdate({ conditionValue: e.target.value })}
                            placeholder="Value"
                            className="h-8 text-xs font-mono flex-1 min-w-0"
                          />
                          {renderParamSelector("conditionValue", false)}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Probability Block */}
                  {subtype === EdgeSubtype.Probabilistic && (
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-semibold text-slate-700">Probability (0 to 1)</span>
                      <div className="flex items-center gap-2">
                        <Input
                          value={String(data?.probabilityValue ?? (data?.probability ?? 0.5))}
                          onChange={(e) => onUpdate({ probabilityValue: e.target.value })}
                          placeholder="0.5 or Param"
                          className="h-8 text-xs font-mono flex-1"
                        />
                        {renderParamSelector("probabilityValue", false)}
                      </div>
                    </div>
                  )}

                  {/* Amount Block */}
                  {!isTrigger && (
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-semibold text-slate-700">Transferred Amount</span>
                      <div className="flex items-center gap-2">
                        <Input
                          value={String(data?.value ?? 1)}
                          onChange={(e) => onUpdate({ value: e.target.value })}
                          placeholder="1 or Param"
                          className="h-8 text-xs font-mono flex-1"
                        />
                        {renderParamSelector("value", false)}
                      </div>
                    </div>
                  )}

                </div>
              </PopoverContent>
            )}
          </Popover>}
        </div>
      </div>
    </EdgeLabelRenderer>
  );
};
