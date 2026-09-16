// adapters/edge-dom.adapter.ts
export const getEdgePathElements = (edgeId: string): SVGPathElement[] => {
  return Array.from(document.querySelectorAll(`.react-flow__edge[data-id="${edgeId}"] .react-flow__edge-path`)) as SVGPathElement[];
};

export const getFlowElement = () => document.querySelector('.react-flow');

export const getFlowElements = () => document.querySelectorAll('.react-flow');