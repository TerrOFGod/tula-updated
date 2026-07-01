// adapters/edge-dom.adapter.ts
export const getEdgePathElement = (edgeId: string): SVGPathElement | null => {
  return document.querySelector(
    `.react-flow__edge[data-id="${edgeId}"] path`
  );
};

export const getFlowElement = () => document.querySelector('.react-flow');

export const getFlowElements = () => document.querySelectorAll('.react-flow');