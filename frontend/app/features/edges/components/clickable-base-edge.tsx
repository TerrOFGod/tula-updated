import { forwardRef } from "react";
import type { BaseEdgeProps } from "@xyflow/react";

const ClickableBaseEdge = forwardRef<SVGPathElement, BaseEdgeProps>(({
  id,
  path,
  style,
  markerEnd,
  markerStart,
  interactionWidth = 20,
  onClick,
  onContextMenu,
}, ref) => {
  return (
    <>
      <path
        ref={ref}
        id={id}
        style={style}
        d={path}
        fill="none"
        className="react-flow__edge-path"
        markerEnd={markerEnd}
        markerStart={markerStart}
      />
      {interactionWidth && (
        <path
          d={path}
          fill="none"
          strokeOpacity={0}
          strokeWidth={interactionWidth}
          className="react-flow__edge-interaction"
          onClick={onClick}
          onContextMenu={onContextMenu}
        />
      )}
    </>
  );
});

ClickableBaseEdge.displayName = "BaseEdge";

export default ClickableBaseEdge;