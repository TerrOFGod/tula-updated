import { useCallback } from "react";
import { useStore } from "@/state/store/store";

export const useGraphIO = () => {
  const exportGraph = useCallback(() => {
    const state = useStore.getState();
    const graphData = {
      nodes: state.nodes,
      edges: state.edges,
      parameters: state.parameters,
      abstractions: state.abstractions,
    };

    const jsonString = JSON.stringify(graphData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `tula-graph-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const importGraph = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (Array.isArray(data.nodes) && Array.isArray(data.edges)) {
          const state = useStore.getState();
          const sortedNodes = [...data.nodes].sort((a: any, b: any) => {
            if (!a.parentId && b.parentId) return -1;
            if (a.parentId && !b.parentId) return 1;
            if (a.parentId === b.id) return 1;
            if (b.parentId === a.id) return -1;
            return 0;
          });
          state.setNodes(sortedNodes);
          state.setEdges(data.edges);
          if (Array.isArray(data.parameters)) {
            state.setParameters(data.parameters);
          }
          if (Array.isArray(data.abstractions)) {
            state.setAbstractions(data.abstractions);
          }
        } else {
          console.error("Invalid graph format: missing nodes or edges array");
          alert("Invalid graph format. File must contain nodes and edges arrays.");
        }
      } catch (err) {
        console.error("Failed to parse JSON", err);
        alert("Failed to parse graph file.");
      }
    };
    reader.readAsText(file);
  }, []);

  return { exportGraph, importGraph };
};
