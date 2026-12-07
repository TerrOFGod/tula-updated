import React from "react";
import { EdgeMenu } from "./edge-menu";
import { EdgeValueInput } from "./edge-value-input";
import { EdgeParticles } from "./edge-particles";
import { EdgeBlock, EdgeSubtype } from '@tula/shared-types';
import { EdgePathType } from "../model/edge.types";

interface EdgeUIProps {
  isMenuOpen: boolean;
  menuPosition: { x: number; y: number };
  menuRef: React.RefObject<HTMLDivElement | null>;
  onSelectType: (block: EdgeBlock, subtype: EdgeSubtype) => void;
  onChangePath: (type: EdgePathType) => void;
  hasHandlers?: boolean;
  onResetHandlers?: () => void;
  onDeleteEdge?: () => void;
  onCloseMenu: () => void;
  center: { x: number; y: number };
  edgeSubtype: EdgeSubtype;
  edgeData: Record<string, unknown>;
  onUpdateEdgeData: (updates: Record<string, unknown>) => void;
  edgeId: string;
  strokeColor: string;
  getPointAtProgress: (progress: number) => { x: number; y: number };
  sourceNodeId: string;
}

export const EdgeUI: React.FC<EdgeUIProps> = ({
  isMenuOpen,
  menuPosition,
  menuRef,
  onSelectType,
  onChangePath,
  hasHandlers,
  onResetHandlers,
  onDeleteEdge,
  onCloseMenu,
  center,
  edgeSubtype,
  edgeData,
  onUpdateEdgeData,
  edgeId,
  strokeColor,
  getPointAtProgress,
  sourceNodeId,
}) => {
  return (
    <>
      {isMenuOpen && (
        <EdgeMenu
          position={menuPosition}
          menuRef={menuRef}
          onSelectType={onSelectType}
          onChangePath={onChangePath}
          hasHandlers={hasHandlers}
          onResetHandlers={onResetHandlers}
          onDeleteEdge={onDeleteEdge}
          onClose={onCloseMenu}
        />
      )}
      <EdgeValueInput
        x={center.x}
        y={center.y}
        subtype={edgeSubtype}
        data={edgeData}
        onUpdate={onUpdateEdgeData}
        sourceNodeId={sourceNodeId}
        edgeId={edgeId}
      />
      <EdgeParticles
        edgeId={edgeId}
        color={strokeColor}
        getPointAtProgress={getPointAtProgress}
      />
    </>
  );
};
