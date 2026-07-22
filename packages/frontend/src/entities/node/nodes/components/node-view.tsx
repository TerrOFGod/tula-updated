import React, { useCallback } from "react";
import { useNodeModel } from "../hooks/use-node-model";
import { AnyNode } from "../model/node.types";
import { NodeShell } from "./node-shell";
import { NodeContent } from "./node-content";
import { NodeMenu, useContextMenu } from "./node-menu";
import { useNodeController } from "../hooks/use-node-controller";
import { NodeToolbars } from "./node-toolbars";
import { useStore } from "@/state/store/store";
import { useReactFlow } from "@xyflow/react";
import { Target } from "lucide-react";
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
  const { handleEdit, handleDelete } = useNodeController(node.id, node.type);
  const menu = useContextMenu();

  const editorContext = useNodeEditor();

  const setNodeName = useStore(
    (state) => state.setNodeName,
  );

  const { struct, styleClasses, sizeStyle, modifierStyle, icon, label, name, infoFields } =
    model;

  const triggerEventId = node.data.triggerEvent as string | undefined;
  const targetSourceId = (node.data.targetSourceId as string) || triggerEventId;
  const targetNode = useStore((state) => targetSourceId ? state.nodes.find(n => n.id === targetSourceId) : undefined);
  const endProb = useStore(s => s.endProbabilities?.[node.id]);
  const isSimulating = useStore(s => s.isSimulating);
  const setHoveredTriggerTargetId = useStore(s => s.setHoveredTriggerTargetId);
  const { setCenter, getNode } = useReactFlow();

  const handleTargetClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!targetSourceId) return;
    const tNode = getNode(targetSourceId);
    if (tNode) {
      setCenter(tNode.position.x + (tNode.measured?.width || 0) / 2, tNode.position.y + (tNode.measured?.height || 0) / 2, { zoom: 1.5, duration: 800 });
    }
  }, [targetSourceId, getNode, setCenter]);

  const renderExtraInfo = () => {
    const data = node.data;
    if (!data) return null;

    switch (struct) {
      case StructType.Source:
        return data.distributionType ? <div className="text-[10px] text-neutral-500 mt-1 font-mono">{data.distributionType as string}</div> : null;
      case StructType.Gate:
        return data.gateType ? <div className="text-[10px] text-neutral-500 mt-1 font-mono">{data.gateType as string}</div> : null;
      case StructType.End:
        return (
          <div className="flex flex-col items-center">
            {data.endType ? <div className="text-[10px] text-neutral-500 mt-1 font-mono">{data.endType as string}</div> : null}
            {endProb && !isSimulating && (
              <div className="text-[10px] font-bold text-blue-600 mt-1 font-mono bg-blue-50 px-1 rounded border border-blue-200 shadow-sm">
                p̂ = {endProb.p_N.toFixed(3)} ± {endProb.ci.toFixed(3)}
              </div>
            )}
          </div>
        );
      case StructType.Pool:
        let poolInfo = data.type as string;
        if (data.type === 'int' && data.range) {
          poolInfo += ` [${(data.range as [number, number]).join('-')}]`;
        } else if (data.type === 'list' && data.listType) {
          poolInfo = `List<${data.listType}>`;
        }
        return poolInfo ? <div className="text-[10px] text-neutral-500 mt-1 font-mono truncate max-w-full px-1">{poolInfo}</div> : null;
      case StructType.Delay:
        return data.delaySteps !== undefined ? <div className="text-[10px] text-neutral-500 mt-1 font-mono">{data.delaySteps as number} steps</div> : null;
      case StructType.Trigger:
        let targetName = targetSourceId;
        if (targetNode) {
           targetName = (targetNode.data?.name as string) || (targetNode.data?.label as string) || targetNode.id;
        }
        return targetName ? <div className="text-[10px] text-neutral-500 mt-1 font-mono truncate max-w-full px-1" title={targetName}>🎯 {targetName}</div> : null;
      default:
        return null;
    }
  };

  const handleNameChange = useCallback(
    (name: string) => {
      if (editorContext) {
        editorContext.updateNodeName(node.id, name);
        return;
      }

      setNodeName(node.id, name);
    },
    [editorContext, node.id, setNodeName],
  );

const showTarget = showTargetOverride ?? (struct !== StructType.Entity);
const showSource = showSourceOverride ?? (struct !== StructType.End && struct !== StructType.Entity);

  const shouldShowLabel = node.type === 'poolNode' || node.type === 'referenceNode';

  return (
    <div onDoubleClick={handleEdit} onContextMenu={menu.open} className="relative">
      {struct === StructType.Trigger && targetSourceId && (
        <button
          className="absolute -top-2 -right-2 z-50 bg-indigo-100 hover:bg-indigo-500 text-indigo-500 hover:text-white border border-indigo-200 rounded-full p-1 cursor-pointer transition-all shadow-sm"
          onMouseEnter={() => setHoveredTriggerTargetId(targetSourceId)}
          onMouseLeave={() => setHoveredTriggerTargetId(null)}
          onClick={handleTargetClick}
          title="Locate Target"
        >
          <Target className="w-3 h-3" />
        </button>
      )}
      <NodeShell
        nodeId={node.id}
        struct={struct}
        styleClasses={styleClasses}
        sizeStyle={sizeStyle}
        modifierStyle={modifierStyle}
        showTarget={showTarget}
        showSource={showSource}
      >
        <NodeContent iconComponent={icon} label={label} hideLabel={!shouldShowLabel}>
          {renderExtraInfo()}
          {children}
        </NodeContent>
      </NodeShell>
      <NodeToolbars handleNameChange={handleNameChange} initialName={name} infoFields={infoFields} />
      <NodeMenu
        onEdit={handleEdit}
        onDelete={handleDelete}
        visible={menu.visible}
        position={menu.position}
        menuRef={menu.menuRef}
        onClose={menu.close}
        nodeId={node.id}      />
    </div>
  );
};
