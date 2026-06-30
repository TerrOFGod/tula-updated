import React from "react";
import { createPortal } from "react-dom";
import {  EdgePathType } from "../model/edge.types";
import { EdgeSubtype, EdgeBlock } from '@tula/shared-types';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/ui/collapsible';

interface EdgeMenuProps {
  position: { x: number; y: number };
  menuRef: React.RefObject<HTMLDivElement | null>;
  onSelectType: (block: EdgeBlock, subtype: EdgeSubtype) => void;
  onChangePath: (type: EdgePathType) => void;
  onClose: () => void;
}

export const EdgeMenu: React.FC<EdgeMenuProps> = ({
  position,
  menuRef,
  onSelectType,
  onChangePath,
  onClose,
}) => {
  const sections = [
    { title: "Resource (сплошная)", block: EdgeBlock.Resource },
    { title: "Trigger (пунктир)", block: EdgeBlock.Trigger },
  ];

  const handleSelect = (block: EdgeBlock, subtype: EdgeSubtype) => {
    onSelectType(block, subtype);
    onClose();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="nopan"
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
        backgroundColor: "white",
        border: "1px solid #ccc",
        borderRadius: "4px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
        zIndex: 10000,
      }}
    >
      {sections.map((sec) => (
        <Collapsible key={sec.block}>
          <CollapsibleTrigger>{sec.title}</CollapsibleTrigger>
          <CollapsibleContent>
            {[EdgeSubtype.Default, EdgeSubtype.Conditional, EdgeSubtype.Probabilistic, EdgeSubtype.Modifier].map((sub) => (
              <div
                key={sub}
                className="hover:bg-gray-300 px-4 py-1 cursor-pointer capitalize"
                onClick={() => handleSelect(sec.block, sub)}
              >
                {sub}
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      ))}
      <Collapsible key="path">
        <CollapsibleTrigger>Форма пути</CollapsibleTrigger>
        <CollapsibleContent>
          {(["bezier", "straight", "smoothstep"] as EdgePathType[]).map((t) => (
            <div
              key={t}
              className="hover:bg-gray-300 px-4 py-1 cursor-pointer capitalize"
              onClick={() => {
                onChangePath(t);
                onClose();
              }}
            >
              {t}
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </div>,
    document.body,
  );
};
