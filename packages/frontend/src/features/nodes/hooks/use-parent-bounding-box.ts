// app/features/nodes/hooks/use-parent-bounding-box.ts
import { useEffect, useRef } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useStore } from '@/shared/store/store';

export const useParentBoundingBox = (parentId: string, enabled: boolean, padding = 20) => {
  const { getNodes, updateNodeData } = useStore();
  const { getNode } = useReactFlow(); // получаем узел с актуальными measured

  useEffect(() => {
    if (!enabled) return;

    const nodes = getNodes();
    const children = nodes.filter((node) => node.parentId === parentId);
    if (children.length === 0) {
      updateNodeData(parentId, { width: 60, height: 60 });
      return;
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    children.forEach((child) => {
      // Используем getNode из react-flow, чтобы получить актуальные measured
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

    const newWidth = Math.max(60, maxX - minX + padding * 2);
    const newHeight = Math.max(60, maxY - minY + padding * 2);

    updateNodeData(parentId, { width: newWidth, height: newHeight });
  }, [enabled, parentId, getNodes, updateNodeData, getNode, padding]);
};