import { forwardRef } from "react";
import type { BaseEdgeProps } from "@xyflow/react";

interface ClickableBaseEdgeProps extends BaseEdgeProps {
  onDoubleClick?: (event: React.MouseEvent) => void;
}

const ClickableBaseEdge = forwardRef<SVGPathElement, ClickableBaseEdgeProps>(({
  id,
  path,
  style,
  markerEnd,
  markerStart,
  interactionWidth = 20,
  onClick,
  onDoubleClick,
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
          onDoubleClick={onDoubleClick}
          onContextMenu={onContextMenu}
        />
      )}
    </>
  );
});

ClickableBaseEdge.displayName = "BaseEdge";

export default ClickableBaseEdge;
