import React, { useCallback } from "react";
import { useNodeModel } from "../hooks/use-node-model";
import { AnyNode } from "../model/node.types";
import { NodeShell } from "./node-shell";
import { NodeContent } from "./node-content";
import { useNodeController } from "../hooks/use-node-controller";
import { NodeToolbars } from "./node-toolbars";
import { useStore } from "@/state/store/store";
import { useReactFlow, useStore as useRfStore } from "@xyflow/react";
import { Link2, Lock, Target } from "lucide-react";
import { useNodeEditor } from "@/entities/node/context/node-editor-context";
import { StructType } from "@tula/shared-types";

interface NodeViewProps {
  node: AnyNode;
  selected: boolean;
  children?: React.ReactNode;
  showTargetOverride?: boolean;
  showSourceOverride?: boolean;
}

export const NodeView: React.FC<NodeViewProps> = ({
  node,
  selected,
  children,
  showTargetOverride,
  showSourceOverride,
}) => {
  const model = useNodeModel(node, selected);
  const { handleEdit } = useNodeController(node.id, node.type);
  const editorContext = useNodeEditor();
  const setNodeName = useStore((state) => state.setNodeName);

  // Discrete zoom tier prevents re-renders on every zoom pixel while enabling semantic LOD
  const zoomTier = useRfStore((s) =>
    s.transform[2] < 0.5 ? "low" : s.transform[2] > 1.15 ? "high" : "normal"
  );

  const { struct, data, styleClasses, sizeStyle, clusterColor, isReference, icon, label, name } = model;

  const triggerEventId = node.data.triggerEvent as string | undefined;
  const targetSourceId = (node.data.targetSourceId as string) || triggerEventId;
  const targetNodeName = useStore((state) => {
    if (struct !== StructType.Trigger || !targetSourceId) return undefined;
    const t = state.nodes.find((n) => n.id === targetSourceId);
    if (!t) return undefined;
    return (t.data?.name as string) || (t.data?.label as string) || t.id;
  });
  const endProb = useStore((s) =>
    struct === StructType.End && !s.isSimulating ? s.endProbabilities?.[node.id] : undefined
  );
  const setHoveredTriggerTargetId = useStore((s) => s.setHoveredTriggerTargetId);
  const { setCenter, getNode } = useReactFlow();

  const handleTargetClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!targetSourceId) return;
    const tNode = getNode(targetSourceId);
    if (tNode) {
      setCenter(
        tNode.position.x + (tNode.measured?.width || 0) / 2,
        tNode.position.y + (tNode.measured?.height || 0) / 2,
        { zoom: 1.5, duration: 800 }
      );
    }
  }, [targetSourceId, getNode, setCenter]);

  const renderExtraInfo = () => {
    if (!data || zoomTier === "low") return null;

    switch (struct) {
      case StructType.Source: {
        const dist = (data.distributionType as string) || "";
        if (!dist) return null;
        let detail = dist;
        if (dist === "temporal") {
          const start = data.startTurn ?? 0;
          const interval = data.interval ?? 1;
          detail = `t≥${start} · /${interval}t`;
        } else if (dist === "normal" && zoomTier === "high") {
          detail = `N(${data.mean ?? 0}, ${data.stddev ?? 1})`;
        } else if (dist === "exponential" && zoomTier === "high") {
          detail = `exp(λ=${data.rate ?? 1})`;
        }
        return <div className="text-[10px] text-emerald-800/80 mt-0.5 font-mono truncate max-w-full px-1">{detail}</div>;
      }
      case StructType.Gate: {
        const gateType = data.gateType as string | undefined;
        return gateType ? (
          <div className="text-[10px] text-amber-800/80 mt-0.5 font-mono">
            {gateType === "probabilistic" ? "chance" : "branch"}
          </div>
        ) : null;
      }
      case StructType.Converter:
        return zoomTier === "high" ? (
          <div className="text-[10px] text-purple-800/80 mt-0.5 font-mono">convert</div>
        ) : null;
      case StructType.End:
        return (
          <div className="flex flex-col items-center">
            {data.endType ? (
              <div className="text-[10px] font-semibold uppercase tracking-wide opacity-75 mt-0.5">
                {data.endType as string}
              </div>
            ) : null}
            {endProb && (
              <div className="text-[10px] font-bold text-blue-700 mt-1 font-mono bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 shadow-sm whitespace-nowrap">
                {(endProb.p_N * 100).toFixed(1)}% ±{(endProb.ci * 100).toFixed(1)}%
              </div>
            )}
          </div>
        );
      case StructType.Pool: {
        let poolInfo = (data.type as string) || "";
        let fillPct: number | null = null;
        if (data.type === "int" && Array.isArray(data.range) && data.range.length === 2) {
          const [min, max] = data.range as [number, number];
          poolInfo = `${min}–${max}`;
          if (max > min) {
            const cur = Number(data.visualValue ?? data.value ?? 0);
            fillPct = Math.max(0, Math.min(100, ((cur - min) / (max - min)) * 100));
          }
        } else if (data.type === "list" && data.listType) {
          poolInfo = `List<${data.listType}>`;
        }
        return (
          <div className="w-full flex flex-col items-center gap-0.5 px-1">
            {fillPct !== null && (
              <div className="w-full h-1 bg-blue-200/80 rounded-full overflow-hidden mt-0.5">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${fillPct}%` }}
                />
              </div>
            )}
            {poolInfo && (
              <div className="text-[10px] text-blue-900/70 font-mono truncate max-w-full">
                {poolInfo}
              </div>
            )}
          </div>
        );
      }
      case StructType.Delay: {
        if (data.delaySteps === undefined) return null;
        const steps = Number(data.delaySteps);
        return (
          <div className="text-[10px] text-indigo-800/80 mt-0.5 font-mono">
            {steps} {steps === 1 ? "step" : "steps"}
          </div>
        );
      }
      case StructType.Trigger: {
        const targetName = targetNodeName ?? targetSourceId;
        return targetName ? (
          <div className="text-[10px] text-cyan-800/80 mt-0.5 font-mono truncate max-w-full px-1" title={targetName}>
            → {targetName}
          </div>
        ) : null;
      }
      default:
        return null;
    }
  };

  const handleNameChange = useCallback(
    (nextName: string) => {
      if (editorContext) {
        editorContext.updateNodeName(node.id, nextName);
        return;
      }
      setNodeName(node.id, nextName);
    },
    [editorContext, node.id, setNodeName]
  );

  const showTarget = showTargetOverride ?? (struct !== StructType.Entity);
  const showSource = showSourceOverride ?? (struct !== StructType.End && struct !== StructType.Entity);
  const shouldShowLabel = node.type === "poolNode" || node.type === "referenceNode";
  const isLockedPool = struct === StructType.Pool && data.const === true;

  return (
    <div onDoubleClick={handleEdit} className="relative group flex flex-col items-center">
      {struct === StructType.Trigger && targetSourceId && (
        <button
          className="absolute -top-2 -left-2 z-50 bg-cyan-100 hover:bg-cyan-600 text-cyan-700 hover:text-white border border-cyan-300 rounded-full p-1 cursor-pointer transition-all shadow-sm"
          onMouseEnter={() => setHoveredTriggerTargetId(targetSourceId)}
          onMouseLeave={() => setHoveredTriggerTargetId(null)}
          onClick={handleTargetClick}
          title="Locate Target"
        >
          <Target className="w-3 h-3" />
        </button>
      )}
      {isReference && (
        <div
          className="absolute -top-2 -left-2 z-40 bg-blue-100 text-blue-700 border border-blue-300 rounded-full p-0.5 shadow-sm pointer-events-none"
          title="Reference Alias"
        >
          <Link2 className="w-3 h-3" />
        </div>
      )}
      {isLockedPool && !isReference && (
        <div
          className="absolute -top-2 -left-2 z-40 bg-slate-100 text-slate-700 border border-slate-300 rounded-full p-0.5 shadow-sm pointer-events-none"
          title="Constant (locked)"
        >
          <Lock className="w-2.5 h-2.5" />
        </div>
      )}
      <NodeShell
        nodeId={node.id}
        struct={struct}
        styleClasses={styleClasses}
        sizeStyle={sizeStyle}
        clusterColor={clusterColor}
        showTarget={showTarget}
        showSource={showSource}
      >
        <NodeContent iconComponent={icon} label={label} hideLabel={!shouldShowLabel}>
          {renderExtraInfo()}
          {children}
        </NodeContent>
      </NodeShell>
      <NodeToolbars handleNameChange={handleNameChange} initialName={name} struct={struct} data={data} />
    </div>
  );
};
