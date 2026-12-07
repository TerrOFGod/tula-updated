import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useStore } from "@/state/store/store";
import { recalculateEdgesOptimalHandles } from "@/state/store/helpers";
import { authenticatedFetch } from "@/infrastructure/api/api-client";
import { io, Socket } from "socket.io-client";
import { edgeAnimationBus } from "@/features/edges/edge-animation-bus";
import { TreeAnimator } from "@tula/simulation-engine";
import { StepResult, TransferTreeNode } from "@tula/shared-types";
import { buildHiddenAbstraction } from "@/features/abstractions/services/build-hidden-abstraction";

const ANIMATION_DURATION = 1000;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeNodeType(node: { type?: string; data?: Record<string, unknown> }): string {
  const rawStruct = node.data?.struct;
  if (typeof rawStruct === "string" && rawStruct.trim()) {
    return rawStruct.toLowerCase();
  }

  const fromType = String(node.type ?? "").toLowerCase();
  return fromType.endsWith("node") ? fromType.slice(0, -4) : fromType;
}

function toSimNodes(nodes: Array<{ id: string; type?: string; data?: Record<string, unknown> }>) {
  return nodes.map((node) => ({
    id: node.id,
    type: normalizeNodeType(node),
    data: { ...(node.data ?? {}) },
  }));
}

function toSimEdges(edges: Array<{ id: string; source: string; target: string; data?: Record<string, unknown> }>) {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    data: { ...(edge.data ?? {}) },
  }));
}

export function useSimulation() {
  const runningRef = useRef(false);
  const animatingRef = useRef(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const socketRef = useRef<Socket | null>(null);

  const getSocket = useCallback((): Socket => {
    if (!socketRef.current) {
      const backendPort = process.env.NEXT_PUBLIC_BACKEND_PORT || "5000";
      let defaultBackendUrl = `http://localhost:${backendPort}`;
      if (typeof window !== "undefined") {
        defaultBackendUrl = `${window.location.protocol}//${window.location.hostname}:${backendPort}`;
      }
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || defaultBackendUrl;
      socketRef.current = io(`${backendUrl}/simulation`, {
        autoConnect: false,
        transports: ["websocket"],
      });
    }
    return socketRef.current;
  }, []);

  useEffect(() => {
    return () => {
      runningRef.current = false;
      setIsRunning(false);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  const runStep = useCallback(async (mode: 'turn' | 'micro' = 'turn'): Promise<StepResult | null> => {
    const nodes = useStore.getState().nodes;
    const edges = useStore.getState().edges;

    animatingRef.current = true;
    setIsAnimating(true);

    try {
      // 1. Fetch simulation step via WebSockets (Socket.IO)
      const socket = getSocket();
      if (!socket.connected) {
        socket.connect();
      }

      const plan = await new Promise<StepResult>((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          cleanup();
          reject(new Error("WebSocket simulation step timeout"));
        }, 5000);

        const onResult = (res: any) => {
          clearTimeout(timeoutId);
          cleanup();
          resolve(res);
        };
        const onError = (err: any) => {
          clearTimeout(timeoutId);
          cleanup();
          reject(new Error(err.message || "WebSocket simulation step failed"));
        };
        const cleanup = () => {
          socket.off("stepResult", onResult);
          socket.off("simulationError", onError);
        };
        socket.on("stepResult", onResult);
        socket.on("simulationError", onError);
        socket.emit("step", {
          nodes: toSimNodes(nodes as any),
          edges: toSimEdges(edges as any),
          mode: 'micro', // always micro now since frontend drives the loop
          limit: 1,
          pendingTasks: useStore.getState().pendingTasks,
          parameters: useStore.getState().parameters,
        });
      });

      console.log("[SIMULATION STEP] Received plan from backend:", plan);
      useStore.getState().setPendingTasks((plan as any).pendingTasks || []);
      if (mode === 'micro' && (!plan.groups || plan.groups.length === 0)) {
        useStore.getState().setMicroStepCount(c => c + 1);
      }
      
      if (plan.missedEdges && plan.missedEdges.length > 0) {
        console.log("[SIMULATION STEP] Missed edges:", plan.missedEdges);
      }

      if (plan.resolvedEdgeValues) {
        useStore.getState().setResolvedEdgeValues(plan.resolvedEdgeValues);
      }

      if (plan.processedTrees === 0) {
        // Apply state patches immediately (like time changes)
        if (plan.statePatches && plan.statePatches.length > 0) {
          useStore.getState().updateNodesData(
            plan.statePatches.map((patch: any) => ({
              nodeId: patch.nodeId,
              newData: patch.data,
            }))
          );
        }
        return plan;
      }

      // Frame-based batcher for visual node updates
      const batcher = (() => {
        let pendingMap = new Map<string, Record<string, unknown>>();
        let callbacks: Array<() => void> = [];
        let raf: number | null = null;

        return {
          update: (nodeId: string, newData: Record<string, unknown>): Promise<void> => {
            const existing = pendingMap.get(nodeId);
            if (existing) {
              Object.assign(existing, newData);
            } else {
              pendingMap.set(nodeId, { ...newData });
            }

            return new Promise((resolve) => {
              callbacks.push(resolve);
              if (raf === null) {
                raf = requestAnimationFrame(() => {
                  raf = null;
                  const currentBatch: Array<{ nodeId: string; newData: Record<string, unknown> }> = [];
                  for (const [id, data] of pendingMap.entries()) {
                    currentBatch.push({ nodeId: id, newData: data });
                  }
                  const currentCallbacks = callbacks;
                  pendingMap = new Map();
                  callbacks = [];

                  flushSync(() => {
                    useStore.getState().updateNodesData(currentBatch);
                  });

                  currentCallbacks.forEach(cb => cb());
                });
              }
            });
          }
        };
      })();

      // Initialize visualValue for all Pool nodes to their current value
      const initialVisualUpdates: Array<{ nodeId: string; newData: Record<string, unknown> }> = [];
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (node.type === "poolNode" || node.data?.struct === "pool") {
          initialVisualUpdates.push({
            nodeId: node.id,
            newData: { visualValue: Number(node.data?.value) || 0 },
          });
        }
      }
      if (initialVisualUpdates.length > 0) {
        useStore.getState().updateNodesData(initialVisualUpdates);
      }

      // 2. Setup the animator with purely visual callbacks
      const animator = new TreeAnimator(
        {
          animateEdge: async (edgeId: string, unitId: string) => {
            edgeAnimationBus.emit({ edgeId, unitId, duration: ANIMATION_DURATION });
            await wait(ANIMATION_DURATION);
          },

          withdrawUnit: async (tree: TransferTreeNode) => {
            if (tree.isTrigger) return; // Do not visually withdraw for triggers
            
            // Decrement source node value visually
            const node = useStore.getState().nodes.find((n) => n.id === tree.sourceId);
            if (node && (node.type === "poolNode" || node.data?.struct === "pool")) {
              const currentVal = Number(node.data?.visualValue ?? node.data?.value) || 0;
              await batcher.update(tree.sourceId, {
                visualValue: Math.max(0, currentVal - 1),
              });
            }
          },

          depositUnit: async (tree: TransferTreeNode) => {
            if (tree.isTrigger) return; // Do not visually deposit for triggers
            
            // Increment target node value visually
            const node = useStore.getState().nodes.find((n) => n.id === tree.targetId);
            if (node && (node.type === "poolNode" || node.data?.struct === "pool")) {
              const currentVal = Number(node.data?.visualValue ?? node.data?.value) || 0;
              await batcher.update(tree.targetId, {
                visualValue: currentVal + 1,
              });
            }
          },

          finalizeTree: async () => {
            // Visual finalization callback
          },
        }
      );

      // 3. Emit "miss" animations for probabilistic edges that didn't trigger
      if (plan.missedEdges && plan.missedEdges.length > 0) {
        plan.missedEdges.forEach(edgeId => {
          edgeAnimationBus.emit({ edgeId, unitId: `miss-${Math.random()}`, missed: true, duration: ANIMATION_DURATION });
        });
      }

      // 4. Run the animations sequentially by priority groups
      if (plan.groups && plan.groups.length > 0) {
        for (const group of plan.groups) {
          await animator.animateForest(group);
        }
        useStore.getState().setMicroStepCount(c => c + 1);
      }
      // 4 & 5. Merge visualValue clearing and authoritative server patches into one store update
      const mergedUpdates = new Map<string, Record<string, unknown>>();
      const currentNodes = useStore.getState().nodes;
      for (let i = 0; i < currentNodes.length; i++) {
        const node = currentNodes[i];
        if (node.data?.visualValue !== undefined) {
          mergedUpdates.set(node.id, { visualValue: undefined });
        }
      }
      if (plan.statePatches && plan.statePatches.length > 0) {
        for (let i = 0; i < plan.statePatches.length; i++) {
          const patch = plan.statePatches[i];
          const prev = mergedUpdates.get(patch.nodeId);
          mergedUpdates.set(patch.nodeId, prev ? { ...prev, ...patch.data } : { ...patch.data });
        }
      }
      if (mergedUpdates.size > 0) {
        const batch: Array<{ nodeId: string; newData: Record<string, unknown> }> = [];
        for (const [nodeId, newData] of mergedUpdates.entries()) {
          batch.push({ nodeId, newData });
        }
        useStore.getState().updateNodesData(batch);
      }

      const lastEndEvent = plan.events?.find(
        (event: any) => event.type === "GAME_END"
      );

      if (lastEndEvent && runningRef.current) {
        runningRef.current = false;
        setIsRunning(false);
      }

      return plan;
    } catch (error) {
      console.error("Simulation step failed:", error);
      runningRef.current = false;
      setIsRunning(false);
      return null;
    } finally {
      animatingRef.current = false;
      setIsAnimating(false);
    }
  }, []);

  const step = useCallback(async (mode: 'turn' | 'micro' = 'turn') => {
    if (animatingRef.current || runningRef.current) return null;
    
    if (mode === 'micro') {
      return runStep('micro');
    }
    
    // mode === 'turn'
    runningRef.current = true;
    setIsRunning(true);
    let lastPlan = null;
    const limit = useStore.getState().turnLimit || 20;
    
    try {
      for (let i = 0; i < limit; i++) {
        if (!runningRef.current) break; // Stopped by user
        
        lastPlan = await runStep('micro');
        // If turn finishes naturally (no pending tasks for the current wave)
        if (!lastPlan || (lastPlan.pendingTasks && lastPlan.pendingTasks.length === 0)) {
           break;
        }
        
        if (i < limit - 1 && runningRef.current) {
          await wait(ANIMATION_DURATION);
        }
      }
    } finally {
      runningRef.current = false;
      setIsRunning(false);
    }
    return lastPlan;
  }, [runStep]);

  const stop = useCallback(() => {
    runningRef.current = false;
    setIsRunning(false);
  }, []);

  const start = useCallback(async (mode: 'turn' | 'micro' = 'turn') => {
    if (runningRef.current || animatingRef.current) return;
    runningRef.current = true;
    setIsRunning(true);

    const runLoop = async () => {
      while (runningRef.current) {
        await runStep('micro');
        if (runningRef.current) {
          await wait(ANIMATION_DURATION);
        }
      }
    };
    runLoop().catch((err) => {
      console.error("[SIMULATION LOOP ERROR]", err.message);
      stop();
    });
  }, [runStep, stop]);

  const reset = useCallback(() => {
    stop();
    setIsAnimating(false);
    animatingRef.current = false;

    const { nodes, edges, parameters, abstractions } = useStore.getState();

    const nonHiddenNodes = nodes.filter((n) => !n.data?.isHiddenInstance);
    const nonHiddenNodeIds = new Set(nonHiddenNodes.map((n) => n.id));
    const finalEdges = edges.filter((e) => nonHiddenNodeIds.has(e.source) && nonHiddenNodeIds.has(e.target));
    const finalParameters = parameters.filter((p) => !(p as any).isHiddenInstance);

    const hiddenNodes: typeof nonHiddenNodes = [];
    const finalNodes = nonHiddenNodes.map((node) => {
      const isPool = node.type === "poolNode" || node.data?.struct === "pool";
      const isDelay = node.type === "delayNode" || node.data?.struct === "delay";
      if (isPool) {
        const initial = Number(node.data?.initialValue) || 0;
        let items: string[] | undefined = undefined;

        if (node.data?.type === "list" && node.data?.listType && initial > 0) {
          const listType = String(node.data.listType);
          items = [];
          for (let i = 0; i < initial; i++) {
            const hiddenAbst = buildHiddenAbstraction(listType, abstractions);
            if (hiddenAbst) {
              items.push(hiddenAbst.entityNodeId);
              hiddenAbst.nodes.forEach((n) => { n.data.isHiddenInstance = true; });
              hiddenAbst.parameters?.forEach((p) => { (p as any).isHiddenInstance = true; });
              hiddenNodes.push(...hiddenAbst.nodes);
              finalEdges.push(...hiddenAbst.edges);
              if (hiddenAbst.parameters) finalParameters.push(...hiddenAbst.parameters);
            }
          }
        }

        return {
          ...node,
          data: {
            ...node.data,
            value: initial,
            label: String(initial),
            visualValue: undefined,
            items,
          },
        };
      }
      if (isDelay) {
        return {
          ...node,
          data: {
            ...node.data,
            buffer: [],
            bufferSize: 0,
            readyCount: 0,
          },
        };
      }
      return node;
    });

    if (hiddenNodes.length > 0) {
      finalNodes.push(...hiddenNodes);
    }

    const updatedEdges = recalculateEdgesOptimalHandles(finalNodes, finalEdges);
    useStore.setState({
      pendingTasks: [],
      microStepCount: 0,
      resolvedEdgeValues: {},
      nodes: finalNodes,
      edges: updatedEdges,
      parameters: finalParameters,
    });
  }, [stop]);

  return {
    step,
    start,
    stop,
    reset,
    isRunning,
    isAnimating,
  };
}
