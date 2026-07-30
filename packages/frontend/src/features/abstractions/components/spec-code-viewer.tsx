import React from "react";
import { EntityAbstraction } from "../types";
import { generateSpecFromAbstraction } from "../services/spec-generator";


interface SpecCodeViewerProps {
  abstraction: EntityAbstraction;
}

export const SpecCodeViewer: React.FC<SpecCodeViewerProps> = ({ abstraction }) => {
  const specCode = React.useMemo(() => generateSpecFromAbstraction(abstraction), [abstraction]);

  return (
    <div className="absolute top-0 right-full mr-4 w-80 sm:w-96 bg-neutral-900 text-neutral-100 rounded-lg shadow-xl border border-neutral-700 overflow-hidden z-50 flex flex-col text-left">
      <div className="bg-neutral-800 text-neutral-300 text-xs font-semibold px-3 py-1.5 border-b border-neutral-700 flex justify-between items-center">
        <span>Spec Format</span>
        <span className="text-[10px] bg-neutral-700 px-1.5 py-0.5 rounded">{abstraction.name}.spec</span>
      </div>
      <div className="max-h-96 p-3 overflow-auto">
        <pre className="text-[10px] font-mono whitespace-pre leading-relaxed text-left">
          {specCode}
        </pre>
      </div>
    </div>
  );
};
