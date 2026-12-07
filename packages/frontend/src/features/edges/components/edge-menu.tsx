import React from "react";
import { createPortal } from "react-dom";
import { EdgePathType } from "../model/edge.types";
import { EdgeSubtype, EdgeBlock } from '@tula/shared-types';
import { ChevronRight, RotateCcw, Trash2 } from "lucide-react";
import { useLocale } from "@/shared/i18n/locale-context";

interface EdgeMenuProps {
  position: { x: number; y: number };
  menuRef: React.RefObject<HTMLDivElement | null>;
  onSelectType: (block: EdgeBlock, subtype: EdgeSubtype) => void;
  onChangePath: (type: EdgePathType) => void;
  hasHandlers?: boolean;
  onResetHandlers?: () => void;
  onDeleteEdge?: () => void;
  onClose: () => void;
}

export const EdgeMenu: React.FC<EdgeMenuProps> = ({
  position,
  menuRef,
  onSelectType,
  onChangePath,
  hasHandlers = false,
  onResetHandlers,
  onDeleteEdge,
  onClose,
}) => {
  const { locale } = useLocale();
  const isRu = locale === "ru";

  const sections = [
    {
      title: isRu ? "Ресурсная связь" : "Resource Flow",
      preview: "───▶",
      block: EdgeBlock.Resource,
    },
    {
      title: isRu ? "Триггер / Событие" : "State Trigger",
      preview: "- - ▷",
      block: EdgeBlock.Trigger,
    },
  ];

  const handleSelect = (block: EdgeBlock, subtype: EdgeSubtype) => {
    onSelectType(block, subtype);
    onClose();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="nopan z-[10000] min-w-[220px] bg-white/95 backdrop-blur-md border border-neutral-200/80 rounded-xl shadow-xl p-1.5 flex flex-col gap-1 text-sm font-medium animate-in fade-in zoom-in-95 duration-150"
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
      }}
    >
      {sections.map((sec) => (
        <div key={sec.block} className="group relative">
          <div className="flex items-center justify-between w-full px-2.5 py-2 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 text-neutral-700 cursor-default transition-colors">
            <span className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-neutral-400 w-9">{sec.preview}</span>
              <span>{sec.title}</span>
            </span>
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
          <span>{isRu ? "Форма пути" : "Path Style"}</span>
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

      {hasHandlers && onResetHandlers && (
        <button
          type="button"
          className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg hover:bg-amber-50 hover:text-amber-700 text-neutral-700 cursor-pointer transition-colors text-left"
          onClick={() => {
            onResetHandlers();
            onClose();
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isRu ? "Сбросить изгибы" : "Reset Bend Points"}</span>
        </button>
      )}

      {onDeleteEdge && (
        <>
          <div className="h-px bg-neutral-200/80 my-0.5 mx-1" />
          <button
            type="button"
            className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer transition-colors text-left"
            onClick={() => {
              onDeleteEdge();
              onClose();
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isRu ? "Удалить связь" : "Delete Edge"}</span>
          </button>
        </>
      )}
    </div>,
    document.body,
  );
};
