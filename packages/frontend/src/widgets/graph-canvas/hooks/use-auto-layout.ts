import { useCallback } from "react";
import { Node, useReactFlow } from "@xyflow/react";
import { PortDefinition } from "@tula/shared-types";
import { useStore } from "@/state/store/store";
import {
  buildCanvasProjection,
  getProjectionScopeKey,
  sortBlueprintPorts,
  SUBGRAPH_NODE_PREFIX,
} from "@tula/shared-utils";

let elkInstancePromise: Promise<any> | null = null;
function getElkInstance() {
  if (!elkInstancePromise) {
    elkInstancePromise = import("elkjs/lib/elk.bundled.js").then((mod) => new mod.default());
  }
  return elkInstancePromise;
}

export interface AutoLayoutOptions {
  direction?: "RIGHT" | "DOWN";
  layoutHint?: "zone_left_center_right" | "metric_strip" | "free";
}

function getZonePartition(node: Node): string {
  const struct = String(node.data?.struct ?? "").toLowerCase();
  const type = String(node.type ?? "").toLowerCase().replace(/node$/, "");
  const resolved = struct || type;

  if (resolved === "source") return "0";
  if (resolved === "consumer" || resolved === "end") return "2";
  if (resolved === "gate" || resolved === "converter" || resolved === "trigger" || resolved === "delay") {
    return "1";
  }
  return "0";
}

export const useAutoLayout = () => {
  const { fitView } = useReactFlow();

  const applyLayout = useCallback(
    async (directionOrOptions: "RIGHT" | "DOWN" | AutoLayoutOptions = "RIGHT") => {
      const opts: AutoLayoutOptions =
        typeof directionOrOptions === "string"
          ? { direction: directionOrOptions }
          : directionOrOptions;
      const direction = opts.direction ?? "RIGHT";

      const state = useStore.getState();
      const {
        nodes,
        edges,
        presentation,
        activeTabId,
        breadcrumbGroupIds,
        presentationMode,
        expandedGroupIds,
        showImplicitDependencies,
        parameters,
        autoVerificationResults,
        updateNodes,
        updateGroupPositionsBatch,
        updateScopedPositionsBatch,
        clearAllScopedEdgeWaypoints,
      } = state;

      const projection = buildCanvasProjection({
        nodes: nodes as any,
        edges: edges as any,
        presentation,
        activeTabId,
        breadcrumbGroupIds,
        presentationMode,
        expandedGroupIds,
        showImplicitDependencies,
        parameters,
        autoVerificationResults,
      });

      const targetNodes = projection.viewNodes as Node[];
      const targetEdges = projection.viewEdges;
      if (targetNodes.length === 0) return;

      const isScopedView = !projection.isFullGraph && Boolean(presentation);
      const scopeKey = getProjectionScopeKey(projection.activeRootGroupId);

      const activeGroup = projection.activeRootGroupId
        ? presentation?.groups.find((g) => g.id === projection.activeRootGroupId)
        : undefined;
      const layoutHint = opts.layoutHint ?? activeGroup?.layoutHint ?? "free";

      // Compact strip layout for metric/state strips
      if (layoutHint === "metric_strip") {
        const scopedUpdates: Record<string, { x: number; y: number }> = {};
        const groupUpdates: Record<string, { x: number; y: number }> = {};
        const nodeUpdates: Array<{ id: string; position: { x: number; y: number } }> = [];
        for (let i = 0; i < targetNodes.length; i++) {
          const n = targetNodes[i];
          const pos =
            direction === "RIGHT"
              ? { x: 60 + i * 200, y: 100 }
              : { x: 100, y: 60 + i * 130 };
          scopedUpdates[n.id] = pos;
          if (n.id.startsWith(SUBGRAPH_NODE_PREFIX)) {
            groupUpdates[n.id.slice(SUBGRAPH_NODE_PREFIX.length)] = pos;
          } else {
            nodeUpdates.push({ id: n.id, position: pos });
          }
        }
        if (isScopedView) {
          if (Object.keys(scopedUpdates).length > 0) {
            updateScopedPositionsBatch(scopeKey, scopedUpdates);
          }
          clearAllScopedEdgeWaypoints(scopeKey);
        } else {
          if (Object.keys(groupUpdates).length > 0) updateGroupPositionsBatch(groupUpdates);
          if (nodeUpdates.length > 0) updateNodes(nodeUpdates);
        }
        requestAnimationFrame(() => {
          fitView({ padding: 0.2, maxZoom: 1.15, duration: 350 });
        });
        return;
      }

      const visibleNodeIds = new Set<string>();
      const childrenByParent = new Map<string | undefined, Node[]>();
      for (let i = 0; i < targetNodes.length; i++) {
        const n = targetNodes[i];
        if (n.type === "group" || n.data?.hidden) continue;
        visibleNodeIds.add(n.id);
        const pid = n.parentId && targetNodes.some((p) => p.id === n.parentId) ? n.parentId : undefined;
        const list = childrenByParent.get(pid);
        if (list) list.push(n);
        else childrenByParent.set(pid, [n]);
      }

      const useZones = layoutHint === "zone_left_center_right" && direction === "RIGHT";

      const validPortIds = new Set<string>();

      const buildHierarchy = (parentId: string | undefined): any[] => {
        const children = childrenByParent.get(parentId) || [];
        return children.map((node) => {
          const nodeChildren = buildHierarchy(node.id);
          const hasChildren = nodeChildren.length > 0;
          const isSubgraph = node.id.startsWith(SUBGRAPH_NODE_PREFIX);
          const layoutOptions: Record<string, string> = {};
          if (hasChildren) {
            layoutOptions["elk.padding"] = "[top=40,left=20,bottom=20,right=20]";
            layoutOptions["elk.algorithm"] = "layered";
            layoutOptions["elk.direction"] = direction;
          }
          if (useZones && !isSubgraph) {
            layoutOptions["elk.partitioning.partition"] = getZonePartition(node);
          }

          let elkPorts: any[] | undefined;
          if (isSubgraph) {
            const rawPorts = Array.isArray(node.data?.ports)
              ? (node.data.ports as PortDefinition[])
              : [];
            const sortedPorts = sortBlueprintPorts(rawPorts);
            if (sortedPorts.length > 0) {
              layoutOptions["elk.portConstraints"] = "FIXED_ORDER";
              elkPorts = sortedPorts.map((p, idx) => {
                validPortIds.add(p.id);
                return {
                  id: p.id,
                  layoutOptions: {
                    "elk.port.side": p.direction === "out" ? "EAST" : "WEST",
                    "elk.port.index": String(idx),
                  },
                };
              });
            }
          }

          return {
            id: node.id,
            width: node.measured?.width ?? node.width ?? (isSubgraph ? 320 : 140),
            height:
              node.measured?.height ??
              node.height ??
              (isSubgraph ? Math.max(160, 90 + (elkPorts?.length ?? 0) * 18) : hasChildren ? 200 : 88),
            children: hasChildren ? nodeChildren : undefined,
            ports: elkPorts,
            layoutOptions: Object.keys(layoutOptions).length > 0 ? layoutOptions : undefined,
          };
        });
      };

      const elkChildren = buildHierarchy(undefined);
      const elkEdges = targetEdges
        .filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target))
        .map((e) => {
          const srcHandle = (e as any).sourceHandle as string | undefined;
          const tgtHandle = (e as any).targetHandle as string | undefined;
          return {
            id: e.id,
            sources: [srcHandle && validPortIds.has(srcHandle) ? srcHandle : e.source],
            targets: [tgtHandle && validPortIds.has(tgtHandle) ? tgtHandle : e.target],
          };
        });

      const rootLayoutOptions: Record<string, string> = {
        "elk.algorithm": "layered",
        "elk.direction": direction,
        "elk.edgeRouting": "POLYLINE",
        "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
        "elk.spacing.nodeNode": "90",
        "elk.layered.spacing.nodeNodeBetweenLayers": "160",
        "elk.padding": "[top=50,left=50,bottom=50,right=50]",
      };
      if (useZones) {
        rootLayoutOptions["elk.partitioning.activate"] = "true";
      }

      const graph = {
        id: "root",
        layoutOptions: rootLayoutOptions,
        children: elkChildren,
        edges: elkEdges,
      };

      try {
        const elk = await getElkInstance();
        const layout = await elk.layout(graph);

        const scopedUpdates: Record<string, { x: number; y: number }> = {};
        const groupUpdates: Record<string, { x: number; y: number }> = {};
        const nodeUpdates: Array<{ id: string; position: { x: number; y: number } }> = [];

        const extractPositions = (element: any) => {
          if (element.id !== "root") {
            const pos = { x: element.x || 0, y: element.y || 0 };
            scopedUpdates[String(element.id)] = pos;
            if (String(element.id).startsWith(SUBGRAPH_NODE_PREFIX)) {
              groupUpdates[String(element.id).slice(SUBGRAPH_NODE_PREFIX.length)] = pos;
            } else {
              nodeUpdates.push({ id: element.id, position: pos });
            }
          }
          if (element.children) {
            for (let i = 0; i < element.children.length; i++) {
              extractPositions(element.children[i]);
            }
          }
        };

        extractPositions(layout);
        if (isScopedView) {
          if (Object.keys(scopedUpdates).length > 0) {
            updateScopedPositionsBatch(scopeKey, scopedUpdates);
          }
          clearAllScopedEdgeWaypoints(scopeKey);
        } else {
          if (Object.keys(groupUpdates).length > 0) {
            updateGroupPositionsBatch(groupUpdates);
          }
          if (nodeUpdates.length > 0) {
            updateNodes(nodeUpdates);
          }
        }
        requestAnimationFrame(() => {
          fitView({ padding: 0.2, maxZoom: 1.15, duration: 350 });
        });
      } catch (err) {
        console.error("ELK layout failed", err);
      }
    },
    [fitView]
  );

  return { applyLayout };
};
