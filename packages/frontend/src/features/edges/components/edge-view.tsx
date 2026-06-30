import React from 'react';
import ClickableBaseEdge from '@/app/features/edges/components/clickable-base-edge';

interface EdgeViewProps {
  segments: string[];
  edgeStyle: React.CSSProperties;
  markerEnd?: string;
  onSegmentClick: (event: React.MouseEvent, index: number) => void;
  onContextMenu: (event: React.MouseEvent) => void;
  setPathRef: (el: SVGPathElement | null, index: number) => void;
}

export const EdgeView: React.FC<EdgeViewProps> = ({
  segments,
  edgeStyle,
  markerEnd,
  onSegmentClick,
  onContextMenu,
  setPathRef,
}) => {
  return (
    <>
      {segments.map((path, i) => (
        <ClickableBaseEdge
          key={`seg-${i}`}
          path={path}
          style={edgeStyle}
          markerEnd={i === segments.length - 1 ? markerEnd : undefined}
          onClick={(e) => onSegmentClick(e, i)}
          onContextMenu={onContextMenu}
          ref={(el) => setPathRef(el, i)}
        />
      ))}
    </>
  );
};