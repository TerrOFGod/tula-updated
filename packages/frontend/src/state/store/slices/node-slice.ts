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
import { EdgeFlowStat } from "@tula/shared-types";

export type AnimationSpeed = "1x" | "2x" | "off";

function computeMaxEdgeFlowScore(map: Record<string, EdgeFlowStat>): number {
  let max = 0;
  for (const key in map) {
    const stat = map[key];
    if (!stat) continue;
    const score = stat.totalAmount > 0 ? stat.totalAmount : stat.activations;
    if (score > max) max = score;
  }
  return max;
}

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
  logicalTickCount: number;
  setLogicalTickCount: (val: number | ((prev: number) => number)) => void;
  sessionTargetTicks: number;
  setSessionTargetTicks: (val: number) => void;
  animationSpeed: AnimationSpeed;
  setAnimationSpeed: (speed: AnimationSpeed) => void;
  edgeFlowHeatmap: Record<string, EdgeFlowStat>;
  edgeFlowMaxScore: number;
  showFlowHeatmap: boolean;
  poolHistory: Record<string, number[]>;
  setShowFlowHeatmap: (val: boolean) => void;
  setEdgeFlowHeatmap: (stats: Record<string, EdgeFlowStat>) => void;
  mergeEdgeFlowHeatmap: (delta: Record<string, EdgeFlowStat>) => void;
  appendPoolHistorySnapshot: (snapshot: Record<string, number>, maxPoints?: number) => void;
  appendPoolHistoryBatch: (snapshots: Array<Record<string, number>>, maxPoints?: number) => void;
  clearTelemetry: () => void;
  useSeed: boolean;
  setUseSeed: (val: boolean) => void;
  rngSeed: number;
  setRngSeed: (seed: number) => void;
  rngState: number[] | undefined;
  setRngState: (state: number[] | undefined) => void;
  generateNewSeed: () => number;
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
  logicalTickCount: 0,
  sessionTargetTicks: 10,
  animationSpeed: "1x",
  edgeFlowHeatmap: {},
  edgeFlowMaxScore: 0,
  showFlowHeatmap: true,
  poolHistory: {},
  useSeed: false,
  rngSeed: 42,
  rngState: undefined,
  turnLimit: 100,
  pendingTasks: [],
  setIsDebugMode: (val: boolean) => set({ isDebugMode: val }),
  setMicroStepCount: (val) => set((state) => ({ microStepCount: typeof val === 'function' ? val(state.microStepCount) : val })),
  setLogicalTickCount: (val) => set((state) => ({ logicalTickCount: typeof val === 'function' ? val(state.logicalTickCount) : val })),
  setSessionTargetTicks: (val) => set({ sessionTargetTicks: Math.max(1, Math.floor(val || 1)) }),
  setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
  setShowFlowHeatmap: (showFlowHeatmap) => set({ showFlowHeatmap }),
  setEdgeFlowHeatmap: (stats) =>
    set({
      edgeFlowHeatmap: stats,
      edgeFlowMaxScore: computeMaxEdgeFlowScore(stats),
    }),
  mergeEdgeFlowHeatmap: (delta) =>
    set((state) => {
      const next: Record<string, EdgeFlowStat> = { ...state.edgeFlowHeatmap };
      for (const edgeId in delta) {
        const d = delta[edgeId];
        if (!d) continue;
        const prev = next[edgeId];
        if (prev) {
          next[edgeId] = {
            activations: prev.activations + d.activations,
            totalAmount: prev.totalAmount + d.totalAmount,
          };
        } else {
          next[edgeId] = { activations: d.activations, totalAmount: d.totalAmount };
        }
      }
      return {
        edgeFlowHeatmap: next,
        edgeFlowMaxScore: computeMaxEdgeFlowScore(next),
      };
    }),
  appendPoolHistorySnapshot: (snapshot, maxPoints = 32) =>
    set((state) => {
      const next: Record<string, number[]> = { ...state.poolHistory };
      for (const nodeId in snapshot) {
        const val = snapshot[nodeId];
        if (typeof val !== "number" || !Number.isFinite(val)) continue;
        const prev = next[nodeId];
        const updated = prev ? [...prev, val] : [val];
        next[nodeId] = updated.length > maxPoints ? updated.slice(updated.length - maxPoints) : updated;
      }
      return { poolHistory: next };
    }),
  appendPoolHistoryBatch: (snapshots, maxPoints = 32) =>
    set((state) => {
      if (!snapshots || snapshots.length === 0) return {};
      const next: Record<string, number[]> = { ...state.poolHistory };
      for (let i = 0; i < snapshots.length; i++) {
        const snap = snapshots[i];
        for (const nodeId in snap) {
          const val = snap[nodeId];
          if (typeof val !== "number" || !Number.isFinite(val)) continue;
          const arr = next[nodeId] ? [...next[nodeId], val] : [val];
          next[nodeId] = arr;
        }
      }
      for (const nodeId in next) {
        if (next[nodeId].length > maxPoints) {
          next[nodeId] = next[nodeId].slice(next[nodeId].length - maxPoints);
        }
      }
      return { poolHistory: next };
    }),
  clearTelemetry: () =>
    set({
      edgeFlowHeatmap: {},
      edgeFlowMaxScore: 0,
      poolHistory: {},
    }),
  setUseSeed: (val) => set({ useSeed: val, rngState: undefined }),
  setRngSeed: (seed) => set({ rngSeed: Math.trunc(seed) || 1, rngState: undefined }),
  setRngState: (rngState) => set({ rngState }),
  generateNewSeed: () => {
    const nextSeed = Math.floor(Math.random() * 2147483647) + 1;
    set({ rngSeed: nextSeed, rngState: undefined });
    return nextSeed;
  },
  setTurnLimit: (val) => set({ turnLimit: val }),
  setPendingTasks: (tasks) => set({ pendingTasks: tasks }),
  addNodes: (payload: Node | Node[]) => {
    const newNodes = Array.isArray(payload) ? payload : [payload];
    if (newNodes.length === 0) return;
    set((state) => ({
      nodes: [...state.nodes, ...newNodes],
    }));
  },
  setNodes: (updater) => {
    set((state) => {
      const newNodes = typeof updater === "function" ? updater(state.nodes) : updater;
      return {
        nodes: newNodes,
        edges: recalculateEdgesOptimalHandles(newNodes, state.edges),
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
    set((state) => {
      let changed = false;
      const nodes = state.nodes.map((node) => {
        if (node.id !== id) return node;
        const isPool = node.type === "poolNode" || node.data?.struct === "pool";
        if (isPool) {
          const nextLabel = String(count);
          if (node.data?.label === nextLabel && node.data?.value === count) return node;
          changed = true;
          return {
            ...node,
            data: {
              ...node.data,
              label: nextLabel,
              value: count,
            },
          };
        }
        if (node.data?.label === count) return node;
        changed = true;
        return { ...node, data: { ...node.data, label: count } };
      });
      return changed ? { nodes } : {};
    });
  },

  setNodeName: (id, name) => {
    set((state) => {
      let changed = false;
      const nodes = state.nodes.map((node) => {
        if (node.id !== id || node.data?.name === name) return node;
        changed = true;
        return { ...node, data: { ...node.data, name } };
      });
      return changed ? { nodes } : {};
    });
  },

  updateNodePosition: (nodeId, position) => {
    set((state) => {
      let changed = false;
      const nodes = state.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        if (node.position.x === position.x && node.position.y === position.y) return node;
        changed = true;
        return { ...node, position };
      });
      return changed ? { nodes } : {};
    });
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
    set((state) => {
      let nodesChanged = false;
      const nodes = state.nodes.map((node) => {
        const nextVal = nodeSet.has(node.id);
        if (Boolean(node.data?.deadlocked) === nextVal) return node;
        nodesChanged = true;
        return { ...node, data: { ...node.data, deadlocked: nextVal } };
      });
      let edgesChanged = false;
      const edges = state.edges.map((edge) => {
        const nextVal = edgeSet.has(edge.id);
        if (Boolean(edge.data?.deadlocked) === nextVal) return edge;
        edgesChanged = true;
        return { ...edge, data: { ...edge.data, deadlocked: nextVal } };
      });
      if (!nodesChanged && !edgesChanged) return {};
      return {
        ...(nodesChanged ? { nodes } : {}),
        ...(edgesChanged ? { edges } : {}),
      };
    });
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
    set((state) => {
      let changed = false;
      const nodes = state.nodes.map((node) => {
        const nextColor = clusterColors[node.id] || null;
        if ((node.data?.clusterColor || null) === nextColor) return node;
        changed = true;
        return { ...node, data: { ...node.data, clusterColor: nextColor } };
      });
      return changed ? { nodes } : {};
    });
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
    set((state) => {
      let nodesChanged = false;
      const nodes = state.nodes.map((node) => {
        const nextVal = nodeSet.has(node.id);
        if (Boolean(node.data?.highlighted) === nextVal) return node;
        nodesChanged = true;
        return { ...node, data: { ...node.data, highlighted: nextVal } };
      });
      let edgesChanged = false;
      const edges = state.edges.map((edge) => {
        const nextVal = edgeSet.has(edge.id);
        if (Boolean(edge.data?.highlighted) === nextVal) return edge;
        edgesChanged = true;
        return { ...edge, data: { ...edge.data, highlighted: nextVal } };
      });
      if (!nodesChanged && !edgesChanged) return {};
      return {
        ...(nodesChanged ? { nodes } : {}),
        ...(edgesChanged ? { edges } : {}),
      };
    });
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
