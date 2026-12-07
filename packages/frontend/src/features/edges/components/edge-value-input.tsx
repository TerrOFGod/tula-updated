import React, { useMemo, memo } from "react";
import { EdgeLabelRenderer, Node, useStore as useRfStore } from "@xyflow/react";
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { Button } from '@/shared/ui/button';
import { EdgeSubtype, Parameter } from '@tula/shared-types';
import { useStore } from "@/state/store/store";
import { formatEdgeBadgeText } from "../model/edge.model";

const EDITABLE_SOURCE_TYPES = new Set([
  "sourceNode",
  "poolNode",
  "converterNode",
  "stateNode",
  "valueNode",
  "gateNode",
  "triggerNode",
]);

const EDITABLE_SOURCE_STRUCTS = new Set([
  "source",
  "pool",
  "converter",
  "state",
  "value",
  "gate",
  "trigger",
]);

const nodeMapCache = new WeakMap<Node[], Map<string, Node>>();
function getNodeMap(nodes: Node[]): Map<string, Node> {
  let map = nodeMapCache.get(nodes);
  if (!map) {
    map = new Map<string, Node>();
    for (let i = 0; i < nodes.length; i++) {
      map.set(nodes[i].id, nodes[i]);
    }
    nodeMapCache.set(nodes, map);
  }
  return map;
}

interface EdgeValueInputProps {
  x: number;
  y: number;
  subtype: EdgeSubtype;
  data: Record<string, unknown>;
  onUpdate: (updates: Record<string, unknown>) => void;
  sourceNodeId: string;
  edgeId: string;
}

export const EdgeValueInput: React.FC<EdgeValueInputProps> = memo(({
  x,
  y,
  subtype,
  data,
  onUpdate,
  sourceNodeId,
  edgeId,
}) => {
  const parameters = useStore((state) => state.parameters);
  const showParamNames = useStore((state) => state.showParamNames);
  const liveResolvedValue = useStore((state) =>
    state.resolvedEdgeValues ? state.resolvedEdgeValues[edgeId] : undefined
  );
  const isZoomedOut = useRfStore((s) => s.transform[2] < 0.5);

  const sourceMeta = useStore((state) => {
    const n = getNodeMap(state.nodes).get(sourceNodeId);
    if (!n) return "";
    const struct = String((n.data as { struct?: string })?.struct ?? "").toLowerCase();
    return `${n.type ?? ""}|${struct}`;
  });

  const boundPoolNamesKey = useStore((state) => {
    if (state.showParamNames || state.parameters.length === 0) return "";
    let hasBound = false;
    for (let i = 0; i < state.parameters.length; i++) {
      if (state.parameters[i].type === "bound") {
        hasBound = true;
        break;
      }
    }
    if (!hasBound) return "";
    const nodeMap = getNodeMap(state.nodes);
    const parts: string[] = [];
    for (let i = 0; i < state.parameters.length; i++) {
      const p = state.parameters[i];
      if (p.type === "bound") {
        const targetPool = nodeMap.get(p.targetPoolId);
        const label =
          (targetPool?.data?.name as string) ||
          (targetPool?.data?.label as string) ||
          "UnknownPool";
        parts.push(`${p.id}:${label}`);
      }
    }
    return parts.join("\0");
  });

  const [sourceType, sourceStruct] = sourceMeta ? sourceMeta.split("|") : ["", ""];
  const isEditable =
    sourceMeta !== "" &&
    (EDITABLE_SOURCE_TYPES.has(sourceType) || EDITABLE_SOURCE_STRUCTS.has(sourceStruct));

  const boundPoolLabels = useMemo(() => {
    const map = new Map<string, string>();
    if (!boundPoolNamesKey) return map;
    const entries = boundPoolNamesKey.split("\0");
    for (let i = 0; i < entries.length; i++) {
      const sepIdx = entries[i].indexOf(":");
      if (sepIdx !== -1) {
        map.set(entries[i].slice(0, sepIdx), entries[i].slice(sepIdx + 1));
      }
    }
    return map;
  }, [boundPoolNamesKey]);

  const compiledParamReplacers = useMemo(() => {
    if (showParamNames || parameters.length === 0) return [];
    const sortedParams = [...parameters].sort((a, b) => b.name.length - a.name.length);
    return sortedParams.map((p) => {
      let replacement = "{fx}";
      if (p.type === "static") replacement = String(p.value);
      else if (p.type === "bound") replacement = boundPoolLabels.get(p.id) || "UnknownPool";
      else if (p.type === "formula") replacement = `{${p.formula || "fx"}}`;
      return {
        regex: new RegExp(`\\b${p.name}\\b`, "g"),
        replacement,
      };
    });
  }, [showParamNames, parameters, boundPoolLabels]);

  if (subtype === EdgeSubtype.Modifier) return null;

  const isTrigger = data?.edgeBlock === "trigger" || sourceStruct === "trigger";

  const formatExpr = (expr: string) => {
    if (showParamNames || compiledParamReplacers.length === 0) return expr;
    let res = expr;
    for (let i = 0; i < compiledParamReplacers.length; i++) {
      const { regex, replacement } = compiledParamReplacers[i];
      regex.lastIndex = 0;
      res = res.replace(regex, replacement);
    }
    return res;
  };

  const badgeText = formatEdgeBadgeText(subtype, data, isTrigger, formatExpr, liveResolvedValue);

  // Semantic zoom: hide trivial default "1" pills when zoomed out < 0.5x
  if (isZoomedOut && badgeText === "1") {
    return null;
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
          {parameters.map((p: Parameter) => (
            <SelectItem key={p.id} value={p.name} className="text-[10px]">
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

  const pillColorClass =
    subtype === EdgeSubtype.Probabilistic
      ? "bg-fuchsia-50/95 border-fuchsia-300 text-fuchsia-900 hover:bg-fuchsia-100"
      : subtype === EdgeSubtype.Conditional
      ? "bg-cyan-50/95 border-cyan-300 text-cyan-900 hover:bg-cyan-100"
      : isTrigger
      ? "bg-sky-50/95 border-sky-300 text-sky-800 hover:bg-sky-100"
      : isEditable
      ? "bg-white/95 border-slate-300 text-slate-800 hover:bg-slate-50"
      : "bg-slate-100 border-slate-200 text-slate-700";

  return (
    <EdgeLabelRenderer>
      <div
        style={{
          position: "absolute",
          transform: `translate(-50%, -50%) translate(${x}px,${y}px)`,
          pointerEvents: "all",
          zIndex: 1001,
        }}
        className="nodrag nopan flex items-center justify-center bg-transparent"
      >
        {badgeText && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={`h-5 px-2 text-[10px] font-semibold font-mono rounded-full shadow-xs border leading-none ${pillColorClass} ${
                  isEditable ? "cursor-pointer" : "cursor-default"
                }`}
              >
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
          </Popover>
        )}
      </div>
    </EdgeLabelRenderer>
  );
});

EdgeValueInput.displayName = "EdgeValueInput";
