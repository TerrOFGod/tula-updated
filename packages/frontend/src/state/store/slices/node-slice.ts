import { StateCreator } from "zustand";
import {
  Node,
  Edge,
  NodeChange,
  applyNodeChanges,
  XYPosition,
  addEdge,
} from "@xyflow/react";
import { recalculateEdgesOptimalHandles } from "../helpers";
import { syncPoolData } from "@/entities/node/lib/node-sync";

export interface NodeSlice {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  addNodes: (payload: Node | Node[]) => void
  setNodes: (payload: Node[] | ((nodes: Node[]) => Node[])) => void;
  deleteNode: (id: string) => void;
  getNode: (id: string) => Node | undefined;
  getNodes: () => Node[];
  setNodeName: (id: string, name: string) => void;
  setNodeLabel: (id: string, count: number) => void;
  updateNodeData: (nodeId: string, newData: Record<string, unknown>) => void;
  updateNodesData: (updates: Array<{ nodeId: string; newData: Record<string, unknown> }>) => void;
  updateNodePosition: (nodeId: string, position: XYPosition) => void;
  updateNodes: (
    updates: { id: string; position?: XYPosition; data?: Record<string, unknown> }[],
  ) => void;
  applyDeadlockHighlight: (deadlockedNodeIds: string[], deadlockedEdgeIds: string[]) => void;
  clearDeadlockHighlight: () => void;
  applyLouvainClustering: (clusterColors: Record<string, string>) => void;
  clearLouvainClustering: () => void;
  highlightVerificationPath: (nodeIds: string[], edgeIds: string[]) => void;
  clearVerificationHighlight: () => void;
  isDebugMode: boolean;
  setIsDebugMode: (val: boolean) => void;
  microStepCount: number;
  setMicroStepCount: (val: number | ((prev: number) => number)) => void;
  turnLimit: number;
  setTurnLimit: (val: number) => void;
  pendingTasks: any[];
  setPendingTasks: (tasks: any[]) => void;
  expandParentBounds: (parentId: string, deltaX: number, deltaY: number) => void;
}

export const createNodeSlice: StateCreator<NodeSlice> = (set, get, api) => ({
  nodes: [],
  edges: [],
  isDebugMode: false,
  microStepCount: 0,
  turnLimit: 100,
  pendingTasks: [],
  setIsDebugMode: (val: boolean) => set({ isDebugMode: val }),
  setMicroStepCount: (val) => set((state) => ({ microStepCount: typeof val === 'function' ? val(state.microStepCount) : val })),
  setTurnLimit: (val) => set({ turnLimit: val }),
  setPendingTasks: (tasks) => set({ pendingTasks: tasks }),
  addNodes: (payload: Node | Node[]) => {
    console.log("🟢 GLOBAL addNodes called", payload);
    const newNodes = Array.isArray(payload) ? payload : [payload];
    set((state) => ({
      nodes: [...state.nodes, ...newNodes],
    }));
  },
  setNodes: (updater) =>{
    console.log("🔴 GLOBAL setNodes called", updater);
    set((state) => {
      const newNodes = typeof updater === "function" ? updater(state.nodes) : updater;
      return { 
        nodes: newNodes, 
        edges: recalculateEdgesOptimalHandles(newNodes, state.edges) 
      };
    });
  },

  onNodesChange: (changes) =>
    set((state) => {
      const newNodes = applyNodeChanges(changes, state.nodes);
      const positionChanged = changes.some(c => c.type === 'position' && c.position);
      
      if (positionChanged) {
        // Collision Resolution (AABB physics)
        const draggingIds = new Set(
          changes.filter(c => c.type === 'position' && (c as any).dragging).map(c => (c as any).id)
        );

        if (draggingIds.size > 0) {
           let resolved = false;
           let iterations = 0;
           const maxIterations = 5; // prevent infinite loops

           while (!resolved && iterations < maxIterations) {
             resolved = true;
             iterations++;

             for (let i = 0; i < newNodes.length; i++) {
               let nodeA = newNodes[i];
               let wA = nodeA.measured?.width ?? Number(nodeA.data?.width ?? 60);
               let hA = nodeA.measured?.height ?? Number(nodeA.data?.height ?? 60);
               let lA = nodeA.position.x;
               let tA = nodeA.position.y;
               let rA = lA + wA;
               let bA = tA + hA;
               const aDragging = draggingIds.has(nodeA.id);

               for (let j = i + 1; j < newNodes.length; j++) {
                 const nodeB = newNodes[j];

                 // Only resolve collisions between nodes on the same hierarchical level
                 if (nodeA.parentId !== nodeB.parentId) continue;

                 const wB = nodeB.measured?.width ?? Number(nodeB.data?.width ?? 60);
                 const hB = nodeB.measured?.height ?? Number(nodeB.data?.height ?? 60);
                 const lB = nodeB.position.x;
                 const tB = nodeB.position.y;
                 const rB = lB + wB;
                 const bB = tB + hB;

                 const overlapX = Math.min(rA, rB) - Math.max(lA, lB);
                 const overlapY = Math.min(bA, bB) - Math.max(tA, tB);

                 if (overlapX > 0 && overlapY > 0) {
                   resolved = false;
                   if (overlapX < overlapY) {
                     const dir = lB < lA ? -1 : 1;
                     if (!draggingIds.has(nodeB.id)) {
                       newNodes[j] = { ...nodeB, position: { ...nodeB.position, x: nodeB.position.x + overlapX * dir } };
                     } else if (!aDragging) {
                       nodeA = { ...nodeA, position: { ...nodeA.position, x: nodeA.position.x - overlapX * dir } };
                       newNodes[i] = nodeA;
                       lA = nodeA.position.x;
                       rA = lA + wA;
                     }
                   } else {
                     const dir = tB < tA ? -1 : 1;
                     if (!draggingIds.has(nodeB.id)) {
                       newNodes[j] = { ...nodeB, position: { ...nodeB.position, y: nodeB.position.y + overlapY * dir } };
                     } else if (!aDragging) {
                       nodeA = { ...nodeA, position: { ...nodeA.position, y: nodeA.position.y - overlapY * dir } };
                       newNodes[i] = nodeA;
                       tA = nodeA.position.y;
                       bA = tA + hA;
                     }
                   }
                 }
               }
             }
           }
        }

        const newEdges = recalculateEdgesOptimalHandles(newNodes, state.edges);
        if (newEdges !== state.edges) {
          return { nodes: newNodes, edges: newEdges };
        }
      }

      return { nodes: newNodes };
    }),

  expandParentBounds: (parentId, deltaX, deltaY) => {
    set((state) => {
      const newNodes = state.nodes.map(node => {
        if (node.id === parentId) {
          return {
            ...node,
            position: {
              x: node.position.x + deltaX,
              y: node.position.y + deltaY
            }
          };
        }
        if (node.parentId === parentId) {
          return {
            ...node,
            position: {
              x: node.position.x - deltaX,
              y: node.position.y - deltaY
            }
          };
        }
        return node;
      });
      return { nodes: newNodes, edges: recalculateEdgesOptimalHandles(newNodes, state.edges) };
    });
  },

  deleteNode: (id) => {
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
      edges: state.edges.filter(
        (edge) => edge.source !== id && edge.target !== id,
      ),
    }));
  },

  getNode: (id) => {
    return get().nodes.find((node) => node.id === id);
  },

  getNodes: () => get().nodes,

  updateNodeData: (nodeId, newData) => {
    set((state) => {
      let changed = false;
      const newNodes = state.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        const syncedData = syncPoolData(node, newData);

        let hasChanges = false;
        for (const key in syncedData) {
          if (node.data[key] !== syncedData[key]) {
            hasChanges = true;
            break;
          }
        }

        let nodeLevelUpdates: any = {};
        if (syncedData.isHiddenInstance === false && node.hidden !== false) {
          nodeLevelUpdates.hidden = false;
          hasChanges = true;
        }

        if (!hasChanges) return node;
        changed = true;
        return { ...node, ...nodeLevelUpdates, data: { ...node.data, ...syncedData } };
      });
      return changed ? { nodes: newNodes } : {};
    });
  },

  updateNodesData: (updates) => {
    if (updates.length === 0) return;
    set((state) => {
      const updateMap = new Map<string, Record<string, unknown>>();
      for (let i = 0; i < updates.length; i++) {
        updateMap.set(updates[i].nodeId, updates[i].newData);
      }
      let changed = false;
      const newNodes = state.nodes.map((node) => {
        const updateData = updateMap.get(node.id);
        if (!updateData) return node;

        const syncedData = syncPoolData(node, updateData);

        let hasChanges = false;
        for (const key in syncedData) {
          if (node.data[key] !== syncedData[key]) {
            hasChanges = true;
            break;
          }
        }

        let nodeLevelUpdates: any = {};
        if (syncedData.isHiddenInstance === false && node.hidden !== false) {
          nodeLevelUpdates.hidden = false;
          hasChanges = true;
        }

        if (!hasChanges) return node;
        changed = true;
        return { ...node, ...nodeLevelUpdates, data: { ...node.data, ...syncedData } };
      });
      return changed ? { nodes: newNodes } : {};
    });
  },

  setNodeLabel: (id, count) => {
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== id) return node;
        const isPool = node.type === "poolNode" || node.data?.struct === "pool";
        if (isPool) {
          return {
            ...node,
            data: {
              ...node.data,
              label: String(count),
              value: count,
            },
          };
        }
        return { ...node, data: { ...node.data, label: count } };
      }),
    }));
  },

  setNodeName: (id, name) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, name: name } } : node,
      ),
    }));
  },

  updateNodePosition: (nodeId, position) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId ? { ...node, position } : node,
      ),
    }));
  },

  updateNodes: (updates) => {
    if (updates.length === 0) return;
    set((state) => {
      const updateMap = new Map<string, { id: string; position?: XYPosition; data?: Record<string, unknown> }>();
      for (let i = 0; i < updates.length; i++) {
        updateMap.set(updates[i].id, updates[i]);
      }
      const newNodes = state.nodes.map((node) => {
        const update = updateMap.get(node.id);
        if (update) {
          return {
            ...node,
            ...(update.position !== undefined && { position: update.position }),
            ...(update.data !== undefined && {
              data: { ...node.data, ...update.data },
            }),
          };
        }
        return node;
      });
      return {
        nodes: newNodes,
        edges: recalculateEdgesOptimalHandles(newNodes, state.edges),
      };
    });
  },

  applyDeadlockHighlight: (deadlockedNodeIds: string[], deadlockedEdgeIds: string[]) => {
    const nodeSet = new Set(deadlockedNodeIds);
    const edgeSet = new Set(deadlockedEdgeIds);
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          deadlocked: nodeSet.has(node.id),
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          deadlocked: edgeSet.has(edge.id),
        },
      })),
    }));
  },

  clearDeadlockHighlight: () => {
    set((state) => {
      let nodesChanged = false;
      const nodes = state.nodes.map((node) => {
        if (!node.data?.deadlocked) return node;
        nodesChanged = true;
        return { ...node, data: { ...node.data, deadlocked: false } };
      });
      let edgesChanged = false;
      const edges = state.edges.map((edge) => {
        if (!edge.data?.deadlocked) return edge;
        edgesChanged = true;
        return { ...edge, data: { ...edge.data, deadlocked: false } };
      });
      if (!nodesChanged && !edgesChanged) return {};
      return {
        ...(nodesChanged ? { nodes } : {}),
        ...(edgesChanged ? { edges } : {}),
      };
    });
  },

  applyLouvainClustering: (clusterColors: Record<string, string>) => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          clusterColor: clusterColors[node.id] || null,
        },
      })),
    }));
  },

  clearLouvainClustering: () => {
    set((state) => {
      let changed = false;
      const nodes = state.nodes.map((node) => {
        if (!node.data?.clusterColor) return node;
        changed = true;
        return { ...node, data: { ...node.data, clusterColor: null } };
      });
      return changed ? { nodes } : {};
    });
  },

  highlightVerificationPath: (nodeIds, edgeIds) => {
    const nodeSet = new Set(nodeIds);
    const edgeSet = new Set(edgeIds);
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          highlighted: nodeSet.has(node.id),
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          highlighted: edgeSet.has(edge.id),
        },
      })),
    }));
  },

  clearVerificationHighlight: () => {
    set((state) => {
      let nodesChanged = false;
      const nodes = state.nodes.map((node) => {
        if (!node.data?.highlighted) return node;
        nodesChanged = true;
        return { ...node, data: { ...node.data, highlighted: false } };
      });
      let edgesChanged = false;
      const edges = state.edges.map((edge) => {
        if (!edge.data?.highlighted) return edge;
        edgesChanged = true;
        return { ...edge, data: { ...edge.data, highlighted: false } };
      });
      if (!nodesChanged && !edgesChanged) return {};
      return {
        ...(nodesChanged ? { nodes } : {}),
        ...(edgesChanged ? { edges } : {}),
      };
    });
  },
});
