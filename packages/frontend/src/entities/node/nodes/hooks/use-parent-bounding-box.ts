import { useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useStore } from '@/state/store/store';
import { useShallow } from 'zustand/react/shallow';

export const useParentBoundingBox = (parentId: string, enabled: boolean, padding = 20) => {
  const updateNodeData = useStore((state) => state.updateNodeData);
  const { getNode } = useReactFlow();

  // Trigger effect when any child of this parent moves or resizes
  const childrenDeps = useStore(
    useShallow((state) => 
      state.nodes
        .filter((n) => n.parentId === parentId)
        .map((n) => `${n.id}-${n.position.x}-${n.position.y}-${n.measured?.width}-${n.measured?.height}`)
        .join(',')
    )
  );

  useEffect(() => {
    if (!enabled) return;

    // Use getState().nodes for calculations to avoid unnecessary full-store reactivity
    const nodes = useStore.getState().nodes;
    const children = nodes.filter((node) => node.parentId === parentId);
    
    if (children.length === 0) {
      updateNodeData(parentId, { width: 60, height: 60 });
      return;
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    children.forEach((child) => {
      const rfNode = getNode(child.id);
      const width = rfNode?.measured?.width ?? child.measured?.width ?? 60;
      const height = rfNode?.measured?.height ?? child.measured?.height ?? 60;
      const x = child.position.x;
      const y = child.position.y;

      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + width);
      maxY = Math.max(maxY, y + height);
    });

    if (!isFinite(minX)) return;

    let deltaX = 0;
    let deltaY = 0;

    if (minX < padding) {
      deltaX = minX - padding;
    }
    if (minY < padding) {
      deltaY = minY - padding;
    }

    if (deltaX !== 0 || deltaY !== 0) {
      useStore.getState().expandParentBounds(parentId, deltaX, deltaY);
      return;
    }

    const newWidth = Math.max(60, maxX - minX + padding * 2);
    const newHeight = Math.max(60, maxY - minY + padding * 2);

    updateNodeData(parentId, { width: newWidth, height: newHeight });
  }, [enabled, parentId, childrenDeps, updateNodeData, getNode, padding]);
};