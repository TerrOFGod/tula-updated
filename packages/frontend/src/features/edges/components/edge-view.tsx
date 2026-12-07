import React, { memo, useCallback } from 'react';
import ClickableBaseEdge from '@/features/edges/components/clickable-base-edge';

interface EdgeSegmentProps {
  index: number;
  path: string;
  edgeStyle: React.CSSProperties;
  markerEnd?: string;
  onSegmentDoubleClick: (event: React.MouseEvent, index: number) => void;
  onContextMenu: (event: React.MouseEvent) => void;
  setPathRef: (el: SVGPathElement | null, index: number) => void;
}

const EdgeSegment = memo<EdgeSegmentProps>(({
  index,
  path,
  edgeStyle,
  markerEnd,
  onSegmentDoubleClick,
  onContextMenu,
  setPathRef,
}) => {
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onSegmentDoubleClick(e, index);
    },
    [onSegmentDoubleClick, index]
  );

  const handleRef = useCallback(
    (el: SVGPathElement | null) => {
      setPathRef(el, index);
    },
    [setPathRef, index]
  );

  return (
    <ClickableBaseEdge
      path={path}
      style={edgeStyle}
      markerEnd={markerEnd}
      onDoubleClick={handleDoubleClick}
      onContextMenu={onContextMenu}
      ref={handleRef}
    />
  );
});

EdgeSegment.displayName = 'EdgeSegment';

interface EdgeViewProps {
  segments: string[];
  edgeStyle: React.CSSProperties;
  markerEnd?: string;
  onSegmentDoubleClick: (event: React.MouseEvent, index: number) => void;
  onContextMenu: (event: React.MouseEvent) => void;
  setPathRef: (el: SVGPathElement | null, index: number) => void;
}

export const EdgeView: React.FC<EdgeViewProps> = memo(({
  segments,
  edgeStyle,
  markerEnd,
  onSegmentDoubleClick,
  onContextMenu,
  setPathRef,
}) => {
  return (
    <>
      {segments.map((path, i) => (
        <EdgeSegment
          key={`seg-${i}`}
          index={i}
          path={path}
          edgeStyle={edgeStyle}
          markerEnd={i === segments.length - 1 ? markerEnd : undefined}
          onSegmentDoubleClick={onSegmentDoubleClick}
          onContextMenu={onContextMenu}
          setPathRef={setPathRef}
        />
      ))}
    </>
  );
});

EdgeView.displayName = 'EdgeView';
