import React from "react";
import { createPortal } from "react-dom";
import { EdgePathType } from "../model/edge.types";
import { EdgeSubtype, EdgeBlock } from '@tula/shared-types';
import { ChevronRight } from "lucide-react";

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
      className="nopan z-[10000] min-w-[200px] bg-white/95 backdrop-blur-md border border-neutral-200/80 rounded-xl shadow-xl p-1.5 flex flex-col gap-1 text-sm font-medium animate-in fade-in zoom-in-95 duration-150"
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
      }}
    >
      {sections.map((sec) => (
        <div key={sec.block} className="group relative">
          <div className="flex items-center justify-between w-full px-2.5 py-2 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 text-neutral-700 cursor-default transition-colors">
            <span>{sec.title}</span>
            <ChevronRight className="w-4 h-4 ml-2 opacity-50" />
          </div>
          <div className="absolute left-full top-0 ml-1 hidden group-hover:flex flex-col gap-1 bg-white/95 backdrop-blur-md border border-neutral-200/80 rounded-xl shadow-xl p-1.5 min-w-[160px] animate-in slide-in-from-left-2 fade-in duration-150">
            {[EdgeSubtype.Default, EdgeSubtype.Conditional, EdgeSubtype.Probabilistic, EdgeSubtype.Modifier].map((sub) => (
              <div
                key={sub}
                className="px-2.5 py-2 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 text-neutral-700 cursor-pointer transition-colors capitalize"
                onClick={() => handleSelect(sec.block, sub)}
              >
                {sub}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="h-px bg-neutral-200/80 my-0.5 mx-1" />

      <div className="group relative">
        <div className="flex items-center justify-between w-full px-2.5 py-2 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 text-neutral-700 cursor-default transition-colors">
          <span>Форма пути</span>
          <ChevronRight className="w-4 h-4 ml-2 opacity-50" />
        </div>
        <div className="absolute left-full top-0 ml-1 hidden group-hover:flex flex-col gap-1 bg-white/95 backdrop-blur-md border border-neutral-200/80 rounded-xl shadow-xl p-1.5 min-w-[160px] animate-in slide-in-from-left-2 fade-in duration-150">
          {(["bezier", "straight", "smoothstep"] as EdgePathType[]).map((t) => (
            <div
              key={t}
              className="px-2.5 py-2 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 text-neutral-700 cursor-pointer transition-colors capitalize"
              onClick={() => {
                onChangePath(t);
                onClose();
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
};
