import { XYPosition } from "@xyflow/react";
import { getFlowElements } from "@/infrastructure/adapters/dom.adapter";

export const isInsideFlow = (screenPos: XYPosition) => { 
  const flows = getFlowElements();
  for (const flow of flows) {
    const flowRect = flow.getBoundingClientRect();
    if (
      screenPos.x >= flowRect.left &&
      screenPos.x <= flowRect.right &&
      screenPos.y >= flowRect.top &&
      screenPos.y <= flowRect.bottom
    ) {
      return true;
    }
  }
  return false;
};