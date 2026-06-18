import { useCallback, useRef, useState } from "react";
import { useStore } from "@store/store";
import { edgeAnimationBus } from "@/app/features/edges/edge-animation-bus";
import { TreeAnimator } from "../tree-runtime";
import { StepResult, TransferTreeNode } from "shared";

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

  const runStep = useCallback(async (): Promise<StepResult | null> => {
    const nodes = useStore.getState().nodes;
    const edges = useStore.getState().edges;

    animatingRef.current = true;
    setIsAnimating(true);

    try {
      // 1. Fetch simulation step from backend API gateway
      const res = await fetch("/api/simulation/step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes: toSimNodes(nodes as any),
          edges: toSimEdges(edges as any),
        }),
      });

      if (!res.ok) {
        throw new Error("Simulation step request failed");
      }

      const plan = await res.json();

      if (plan.processedTrees === 0) {
        // Apply state patches immediately (like time changes)
        plan.statePatches?.forEach((patch: any) => {
          useStore.getState().updateNodeData(patch.nodeId, patch.data);
        });
        return plan;
      }

      // Initialize visualValue for all Pool nodes to their current value
      nodes.forEach((node) => {
        if (node.type === "poolNode" || node.data?.struct === "pool") {
          useStore.getState().updateNodeData(node.id, {
            visualValue: Number(node.data?.value) || 0,
          });
        }
      });

      // 2. Setup the animator with purely visual callbacks
      const animator = new TreeAnimator(
        {
          animateEdge: async (edgeId: string, unitId: string) => {
            edgeAnimationBus.emit({ edgeId, unitId });
            await wait(ANIMATION_DURATION);
          },

          withdrawUnit: async (tree: TransferTreeNode) => {
            // Decrement source node value visually
            const node = useStore.getState().nodes.find((n) => n.id === tree.sourceId);
            if (node && (node.type === "poolNode" || node.data?.struct === "pool")) {
              const currentVal = Number(node.data?.visualValue ?? node.data?.value) || 0;
              useStore.getState().updateNodeData(tree.sourceId, {
                visualValue: Math.max(0, currentVal - 1),
              });
            }
          },

          depositUnit: async (tree: TransferTreeNode) => {
            // Increment target node value visually
            const node = useStore.getState().nodes.find((n) => n.id === tree.targetId);
            if (node && (node.type === "poolNode" || node.data?.struct === "pool")) {
              const currentVal = Number(node.data?.visualValue ?? node.data?.value) || 0;
              useStore.getState().updateNodeData(tree.targetId, {
                visualValue: currentVal + 1,
              });
            }
          },

          finalizeTree: async () => {
            // Visual finalization callback
          },
        },
        ANIMATION_DURATION
      );

      // 3. Run the animations sequentially by priority groups
      for (const group of plan.groups) {
        await animator.animateForest(group);
      }

      // 4. Clear visualValue from all nodes to revert display to authoritative value
      useStore.getState().nodes.forEach((node) => {
        if (node.data?.visualValue !== undefined) {
          useStore.getState().updateNodeData(node.id, {
            visualValue: undefined,
          });
        }
      });

      // 5. Apply the authoritative state patches from the server to guarantee consistency
      plan.statePatches?.forEach((patch: any) => {
        useStore.getState().updateNodeData(patch.nodeId, patch.data);
      });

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

  const step = useCallback(async (): Promise<StepResult | null> => {
    if (animatingRef.current || runningRef.current) return null;
    return runStep();
  }, [runStep]);

  const start = useCallback((interval = 1000) => {
    if (runningRef.current || animatingRef.current) return;

    runningRef.current = true;
    setIsRunning(true);

    const loop = async () => {
      while (runningRef.current) {
        await runStep();
        if (!runningRef.current) break;
        await wait(interval);
      }
      setIsRunning(false);
    };

    loop().catch((error) => {
      console.error("Simulation loop failed", error);
      runningRef.current = false;
      setIsRunning(false);
      animatingRef.current = false;
      setIsAnimating(false);
    });
  }, [runStep]);

  const stop = useCallback(() => {
    runningRef.current = false;
    setIsRunning(false);
  }, []);

  return {
    step,
    start,
    stop,
    isRunning,
    isAnimating,
  };
}
