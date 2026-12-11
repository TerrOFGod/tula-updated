import {
  AggregatedEdgeItem,
  EdgeChannelKind,
  GraphPresentation,
  GroupDiagnosticSummary,
  ImplicitConditionDependency,
  PortDefinition,
  SubgraphGroup,
} from '@tula/shared-types';
import { extractImplicitConditionDependencies } from './condition-dependencies';
import { computeCompactScopeLayout, getProjectionScopeKey } from './compact-layout';
import { sortBlueprintPorts } from './port-operations';
import { classifyEdgeChannel } from './prefix-grouping';
import { extractGroupStateBadges } from './group-state-badges';
import {
  AutoVerificationItemLike,
  BuildCanvasProjectionInput,
  BuildCanvasProjectionOutput,
  PresentationEdgeLike,
  PresentationNodeLike,
} from './types';

export const SUBGRAPH_NODE_PREFIX = 'group::';
export const AGGREGATED_EDGE_PREFIX = 'agg::';
export const IMPLICIT_EDGE_PREFIX = 'implicit::';

const CHANNEL_LABELS: Record<EdgeChannelKind, string> = {
  resource: 'Ресурсы',
  trigger: 'Триггеры',
  modifier: 'Модификаторы',
  probabilistic: 'Вероятности',
  implicit_condition: 'Условие',
};

function getDisplayName(node: PresentationNodeLike | undefined, fallbackId: string): string {
  if (!node) return fallbackId;
  const name = node.data?.name;
  if (typeof name === 'string' && name.trim().length > 0) return name.trim();
  return fallbackId;
}

function isPoolNode(node: PresentationNodeLike): boolean {
  const struct = String(node.data?.struct ?? '').toLowerCase();
  const type = String(node.type ?? '').toLowerCase();
  return struct === 'pool' || type === 'pool' || type === 'poolnode';
}

function buildDiagnostics(
  nodes: PresentationNodeLike[],
  groups: SubgraphGroup[],
  autoVerificationResults: Record<string, AutoVerificationItemLike[]> = {}
): Record<string, GroupDiagnosticSummary> {
  const groupById = new Map<string, SubgraphGroup>();
  const directGroupByNodeId = new Map<string, string>();
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    groupById.set(g.id, g);
    for (let j = 0; j < g.nodeIds.length; j++) {
      directGroupByNodeId.set(g.nodeIds[j], g.id);
    }
  }

  const summaryByGroup: Record<string, GroupDiagnosticSummary> = {};
  for (let i = 0; i < groups.length; i++) {
    summaryByGroup[groups[i].id] = {
      errorCount: 0,
      warningCount: 0,
      deadlockedCount: 0,
      failedVerificationCount: 0,
      problemGroupPath: [],
    };
  }

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.data?.isHiddenInstance) continue;

    const isDeadlocked = Boolean(node.data?.deadlocked);
    const verifyList = autoVerificationResults[node.id] ?? [];
    const failedCount = verifyList.filter((r) => !r.satisfied).length;

    if (!isDeadlocked && failedCount === 0) continue;

    const startGroupId = directGroupByNodeId.get(node.id);
    if (!startGroupId) continue;

    // Build path from root down to startGroupId
    const pathReversed: string[] = [];
    let cursor: string | undefined = startGroupId;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      pathReversed.push(cursor);
      cursor = groupById.get(cursor)?.parentGroupId;
    }
    const problemPath = pathReversed.reverse();

    for (let p = 0; p < problemPath.length; p++) {
      const gid = problemPath[p];
      const summary = summaryByGroup[gid];
      if (!summary) continue;
      if (isDeadlocked) {
        summary.deadlockedCount += 1;
        summary.errorCount += 1;
      }
      if (failedCount > 0) {
        summary.failedVerificationCount += failedCount;
        summary.warningCount += failedCount;
      }
      if (!summary.firstProblemNodeId) {
        summary.firstProblemNodeId = node.id;
        summary.problemGroupPath = problemPath;
      }
    }
  }

  return summaryByGroup;
}

function toAggregatedItem(
  edge: PresentationEdgeLike,
  channelKind: EdgeChannelKind,
  nodeMap: Map<string, PresentationNodeLike>
): AggregatedEdgeItem {
  const src = nodeMap.get(edge.source);
  const tgt = nodeMap.get(edge.target);
  return {
    edgeId: edge.id,
    sourceId: edge.source,
    sourceName: getDisplayName(src, edge.source),
    targetId: edge.target,
    targetName: getDisplayName(tgt, edge.target),
    channelKind,
    edgeSubtype: typeof edge.data?.edgeSubtype === 'string' ? edge.data.edgeSubtype : undefined,
    conditionOperator:
      typeof edge.data?.conditionOperator === 'string' ? edge.data.conditionOperator : undefined,
    conditionValue:
      typeof edge.data?.conditionValue === 'string' ? edge.data.conditionValue : undefined,
    value:
      typeof edge.data?.value === 'number' || typeof edge.data?.value === 'string'
        ? edge.data.value
        : undefined,
    probability:
      typeof edge.data?.probability === 'number' || typeof edge.data?.probability === 'string'
        ? edge.data.probability
        : typeof edge.data?.probabilityValue === 'number' ||
            typeof edge.data?.probabilityValue === 'string'
          ? edge.data.probabilityValue
          : undefined,
  };
}

/**
 * Pure projection builder: converts canonical `(nodes, edges, presentation)` and
 * UI view state into ReactFlow-ready `(viewNodes, viewEdges)` without mutating
 * any canonical simulation or verification data.
 */
export function buildCanvasProjection<
  TNode extends PresentationNodeLike = PresentationNodeLike,
  TEdge extends PresentationEdgeLike = PresentationEdgeLike,
>(
  input: BuildCanvasProjectionInput<TNode, TEdge>
): BuildCanvasProjectionOutput<TNode, TEdge> {
  const {
    nodes,
    edges,
    presentation,
    activeTabId,
    breadcrumbGroupIds,
    presentationMode,
    expandedGroupIds,
    showImplicitDependencies,
    parameters = [],
    autoVerificationResults = {},
  } = input;

  const nodeMap = new Map<string, TNode>();
  const baseVisibleNodes: TNode[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    nodeMap.set(n.id, n);
    if (!n.data?.hidden && !n.data?.isHiddenInstance) {
      baseVisibleNodes.push(n);
    }
  }

  const implicitDependencies: ImplicitConditionDependency[] = showImplicitDependencies
    ? extractImplicitConditionDependencies(baseVisibleNodes, edges, parameters)
    : [];

  const groups = presentation?.groups ?? [];
  const groupDiagnostics = buildDiagnostics(baseVisibleNodes, groups, autoVerificationResults);

  const activeTab = presentation?.views.find((v) => v.id === activeTabId);
  const isFullGraph = !presentation || !activeTab || Boolean(activeTab.isFullGraph);

  const aggregatedEdgesById: Record<string, AggregatedEdgeItem[]> = {};

  // Helper: filter technical nodes in 'mechanics' mode and bridge their incident edges
  const projectLeafScope = (
    scopedNodes: TNode[],
    scopedEdges: TEdge[],
    existingRepresentativeMap?: Map<string, string>
  ): {
    leafNodes: TNode[];
    leafEdges: Array<TEdge | PresentationEdgeLike>;
    removedTechNodeIds: Set<string>;
  } => {
    if (presentationMode !== 'mechanics' || !presentation) {
      return {
        leafNodes: scopedNodes.map((n) => ({ ...n })),
        leafEdges: scopedEdges.map((e) => ({ ...e })),
        removedTechNodeIds: new Set(),
      };
    }

    const removedTechNodeIds = new Set<string>();
    const keptNodes: TNode[] = [];
    for (let i = 0; i < scopedNodes.length; i++) {
      const n = scopedNodes[i];
      if (presentation.nodeRoles[n.id] === 'technical') {
        removedTechNodeIds.add(n.id);
      } else {
        keptNodes.push({ ...n });
      }
    }

    if (removedTechNodeIds.size === 0) {
      return {
        leafNodes: keptNodes,
        leafEdges: scopedEdges.map((e) => ({ ...e })),
        removedTechNodeIds,
      };
    }

    const incomingByTarget = new Map<string, TEdge[]>();
    const outgoingBySource = new Map<string, TEdge[]>();
    const keptEdges: Array<TEdge | PresentationEdgeLike> = [];

    for (let i = 0; i < scopedEdges.length; i++) {
      const e = scopedEdges[i];
      const srcTech = removedTechNodeIds.has(e.source);
      const tgtTech = removedTechNodeIds.has(e.target);

      if (!srcTech && !tgtTech) {
        keptEdges.push({ ...e });
      } else {
        if (tgtTech) {
          let list = incomingByTarget.get(e.target);
          if (!list) {
            list = [];
            incomingByTarget.set(e.target, list);
          }
          list.push(e);
        }
        if (srcTech) {
          let list = outgoingBySource.get(e.source);
          if (!list) {
            list = [];
            outgoingBySource.set(e.source, list);
          }
          list.push(e);
        }
      }
    }

    // Build transitive bridges across chains of removed technical nodes
    const keptNodeIds = new Set(keptNodes.map((n) => n.id));
    const bridgeBuckets = new Map<
      string,
      { source: string; target: string; channelKind: EdgeChannelKind; items: AggregatedEdgeItem[] }
    >();

    for (const techId of removedTechNodeIds) {
      const inEdges = incomingByTarget.get(techId) ?? [];
      for (let i = 0; i < inEdges.length; i++) {
        const inEdge = inEdges[i];
        const visibleSource = existingRepresentativeMap?.get(inEdge.source) ?? inEdge.source;
        if (removedTechNodeIds.has(inEdge.source)) continue;
        if (!keptNodeIds.has(visibleSource) && !visibleSource.startsWith(SUBGRAPH_NODE_PREFIX)) {
          continue;
        }

        // BFS through consecutive technical nodes to visible targets
        const queue: Array<{ nodeId: string; pathEdges: TEdge[] }> = [
          { nodeId: techId, pathEdges: [inEdge] },
        ];
        const visitedTech = new Set<string>([techId]);

        while (queue.length > 0) {
          const current = queue.shift()!;
          const outs = outgoingBySource.get(current.nodeId) ?? [];
          for (let o = 0; o < outs.length; o++) {
            const outEdge = outs[o];
            if (removedTechNodeIds.has(outEdge.target)) {
              if (!visitedTech.has(outEdge.target)) {
                visitedTech.add(outEdge.target);
                queue.push({
                  nodeId: outEdge.target,
                  pathEdges: [...current.pathEdges, outEdge],
                });
              }
            } else {
              const visibleTarget =
                existingRepresentativeMap?.get(outEdge.target) ?? outEdge.target;
              if (visibleSource === visibleTarget) continue;
              if (
                !keptNodeIds.has(visibleTarget) &&
                !visibleTarget.startsWith(SUBGRAPH_NODE_PREFIX)
              ) {
                continue;
              }
              const channelKind = classifyEdgeChannel(inEdge);
              const bucketKey = `bridge::${visibleSource}::${visibleTarget}::${channelKind}`;
              let bucket = bridgeBuckets.get(bucketKey);
              if (!bucket) {
                bucket = {
                  source: visibleSource,
                  target: visibleTarget,
                  channelKind,
                  items: [],
                };
                bridgeBuckets.set(bucketKey, bucket);
              }
              const allPath = [...current.pathEdges, outEdge];
              for (let p = 0; p < allPath.length; p++) {
                const pe = allPath[p];
                if (!bucket.items.some((item) => item.edgeId === pe.id)) {
                  bucket.items.push(toAggregatedItem(pe, classifyEdgeChannel(pe), nodeMap));
                }
              }
            }
          }
        }
      }
    }

    for (const [bucketKey, bucket] of bridgeBuckets.entries()) {
      const edgeId = `${AGGREGATED_EDGE_PREFIX}${bucketKey}`;
      aggregatedEdgesById[edgeId] = bucket.items;
      keptEdges.push({
        id: edgeId,
        source: bucket.source,
        target: bucket.target,
        type: 'aggregated-edge',
        data: {
          channelKind: bucket.channelKind,
          count: bucket.items.length,
          label: `${CHANNEL_LABELS[bucket.channelKind]} (${bucket.items.length})`,
          isMechanicsBridge: true,
        },
      });
    }

    return { leafNodes: keptNodes, leafEdges: keptEdges, removedTechNodeIds };
  };

  // CASE 1: Full graph (or no presentation metadata)
  if (isFullGraph) {
    const visibleIds = new Set(baseVisibleNodes.map((n) => n.id));
    const scopedEdges = edges.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target));
    const { leafNodes, leafEdges } = projectLeafScope(baseVisibleNodes, scopedEdges);
    const leafIds = new Set(leafNodes.map((n) => n.id));

    if (showImplicitDependencies) {
      const seenImplicit = new Set<string>();
      for (let i = 0; i < implicitDependencies.length; i++) {
        const dep = implicitDependencies[i];
        if (!leafIds.has(dep.sourceNodeId) || !leafIds.has(dep.targetNodeId)) continue;
        const pairKey = `${dep.sourceNodeId}::${dep.targetNodeId}`;
        if (seenImplicit.has(pairKey)) continue;
        seenImplicit.add(pairKey);

        const edgeId = `${IMPLICIT_EDGE_PREFIX}${pairKey}`;
        aggregatedEdgesById[edgeId] = [
          {
            edgeId: dep.edgeId,
            sourceId: dep.sourceNodeId,
            sourceName: dep.sourcePoolName,
            targetId: dep.targetNodeId,
            targetName: getDisplayName(nodeMap.get(dep.targetNodeId), dep.targetNodeId),
            channelKind: 'implicit_condition',
            edgeSubtype: 'conditional',
            conditionValue: dep.conditionExpr,
          },
        ];
        leafEdges.push({
          id: edgeId,
          source: dep.sourceNodeId,
          target: dep.targetNodeId,
          type: 'aggregated-edge',
          data: {
            channelKind: 'implicit_condition',
            count: 1,
            label: `Условие: ${dep.sourcePoolName}`,
            isImplicitDependency: true,
          },
        });
      }
    }

    return {
      viewNodes: leafNodes,
      viewEdges: leafEdges,
      aggregatedEdgesById,
      groupDiagnostics,
      implicitDependencies,
      activeRootGroupId: undefined,
      isFullGraph: true,
    };
  }

  // CASE 2: Hierarchical Overview or Drill-Down View
  const groupById = new Map<string, SubgraphGroup>();
  const childrenByParentGroup = new Map<string | undefined, SubgraphGroup[]>();
  const directGroupByNodeId = new Map<string, string>();

  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    groupById.set(g.id, g);
    const list = childrenByParentGroup.get(g.parentGroupId);
    if (list) list.push(g);
    else childrenByParentGroup.set(g.parentGroupId, [g]);

    for (let j = 0; j < g.nodeIds.length; j++) {
      directGroupByNodeId.set(g.nodeIds[j], g.id);
    }
  }

  const scopeGroupId =
    breadcrumbGroupIds.length > 0
      ? breadcrumbGroupIds[breadcrumbGroupIds.length - 1]
      : activeTab?.rootGroupId;

  const collectDescendantNodeIds = (groupId: string): string[] => {
    const g = groupById.get(groupId);
    if (!g) return [];
    const out = [...g.nodeIds];
    const kids = childrenByParentGroup.get(groupId) ?? [];
    for (let i = 0; i < kids.length; i++) {
      out.push(...collectDescendantNodeIds(kids[i].id));
    }
    return out;
  };

  const viewNodes: Array<TNode | PresentationNodeLike> = [];
  const repByCanonicalNodeId = new Map<string, string>();
  const visibleLeafNodes: TNode[] = [];
  const dynamicPortsByGroupId = new Map<string, Map<string, PortDefinition>>();
  const connectedPortsByGroupId = new Map<string, Set<string>>();

  const ensureDynamicPort = (
    groupId: string,
    port: PortDefinition
  ): PortDefinition => {
    let map = dynamicPortsByGroupId.get(groupId);
    if (!map) {
      map = new Map();
      dynamicPortsByGroupId.set(groupId, map);
    }
    const existing = map.get(port.id);
    if (existing) return existing;
    const copy: PortDefinition = { ...port, internalNodeIds: [...port.internalNodeIds] };
    map.set(port.id, copy);
    return copy;
  };

  const markPortConnected = (groupId: string, portId: string) => {
    let set = connectedPortsByGroupId.get(groupId);
    if (!set) {
      set = new Set();
      connectedPortsByGroupId.set(groupId, set);
    }
    set.add(portId);
  };

  const resolveGroupPortForEdge = (
    groupId: string,
    direction: 'in' | 'out',
    channelKind: EdgeChannelKind,
    edgeId: string,
    internalNodeId: string
  ): PortDefinition => {
    const portMap = dynamicPortsByGroupId.get(groupId);
    const ports = portMap ? Array.from(portMap.values()) : [];

    // 1. Exact edge ID match (only if internalNodeId still belongs to this port)
    const byEdge = ports.find(
      (p) =>
        (p.direction === direction || p.direction === 'bidirectional') &&
        p.channelKind === channelKind &&
        p.internalEdgeIds?.includes(edgeId) &&
        (p.internalNodeIds.length === 0 || p.internalNodeIds.includes(internalNodeId))
    );
    if (byEdge) return byEdge;

    // 2. Internal node ID + channelKind match (supports Split Ports!)
    const byNodeAndChannel = ports.find(
      (p) =>
        (p.direction === direction || p.direction === 'bidirectional') &&
        p.channelKind === channelKind &&
        p.internalNodeIds.includes(internalNodeId)
    );
    if (byNodeAndChannel) return byNodeAndChannel;

    // 3. ChannelKind + direction match
    const byChannel = ports.find(
      (p) =>
        (p.direction === direction || p.direction === 'bidirectional') &&
        p.channelKind === channelKind
    );
    if (byChannel) return byChannel;

    // 4. Fallback virtual port so edge always anchors cleanly to a real Handle
    const fallbackId = `${groupId}::port::${direction}::${channelKind}`;
    return ensureDynamicPort(groupId, {
      id: fallbackId,
      label: CHANNEL_LABELS[channelKind],
      direction,
      channelKind,
      internalNodeIds: [internalNodeId],
      internalEdgeIds: [edgeId],
      order: channelKind === 'trigger' ? 0 : 150,
    });
  };

  const renderGroupOrExpand = (group: SubgraphGroup, fallbackIndex: number) => {
    const isExpanded = Boolean(expandedGroupIds[group.id]);
    const childGroups = childrenByParentGroup.get(group.id) ?? [];

    if (!isExpanded) {
      const allMemberIds = collectDescendantNodeIds(group.id);
      const poolSummaries: Array<{ id: string; name: string; value: number; range?: [number, number] }> = [];
      const memberNodes: PresentationNodeLike[] = [];
      for (let i = 0; i < allMemberIds.length; i++) {
        const mid = allMemberIds[i];
        repByCanonicalNodeId.set(mid, `${SUBGRAPH_NODE_PREFIX}${group.id}`);
        const memberNode = nodeMap.get(mid);
        if (memberNode) {
          memberNodes.push(memberNode);
        }
        if (memberNode && isPoolNode(memberNode) && poolSummaries.length < 5) {
          const rawRange = memberNode.data?.range;
          const validRange =
            Array.isArray(rawRange) &&
            rawRange.length === 2 &&
            typeof rawRange[0] === 'number' &&
            typeof rawRange[1] === 'number' &&
            Number.isFinite(rawRange[0]) &&
            Number.isFinite(rawRange[1]) &&
            rawRange[1] > rawRange[0]
              ? ([rawRange[0], rawRange[1]] as [number, number])
              : undefined;
          poolSummaries.push({
            id: memberNode.id,
            name: getDisplayName(memberNode, memberNode.id),
            value: Number(memberNode.data?.visualValue ?? memberNode.data?.value ?? 0),
            ...(validRange ? { range: validRange } : {}),
          });
        }
      }
      const stateBadges = extractGroupStateBadges(memberNodes, 3);

      for (let p = 0; p < group.ports.length; p++) {
        ensureDynamicPort(group.id, group.ports[p]);
      }

      const savedPos = presentation?.groupPositions?.[group.id];
      const fallbackPos = {
        x: 80 + (fallbackIndex % 3) * 360,
        y: 80 + Math.floor(fallbackIndex / 3) * 260,
      };

      viewNodes.push({
        id: `${SUBGRAPH_NODE_PREFIX}${group.id}`,
        type: 'subgraphNode',
        position: savedPos ?? fallbackPos,
        data: {
          groupId: group.id,
          title: group.title,
          accentColor: group.accentColor,
          isManual: group.isManual,
          memberCount: allMemberIds.length,
          poolSummaries,
          stateBadges,
          ports: group.ports,
          connectedPortIds: [],
          hasChildren: childGroups.length > 0 || group.nodeIds.length > 0,
          expanded: false,
          diagnostic: groupDiagnostics[group.id],
          layoutHint: group.layoutHint ?? 'free',
          instanceMeta: presentation?.instances?.[group.id],
        },
      });
      return;
    }

    // Expanded inline: render child groups and direct member leaf nodes
    for (let c = 0; c < childGroups.length; c++) {
      renderGroupOrExpand(childGroups[c], c);
    }
    for (let m = 0; m < group.nodeIds.length; m++) {
      const node = nodeMap.get(group.nodeIds[m]);
      if (!node || node.data?.hidden || node.data?.isHiddenInstance) continue;
      if (presentationMode === 'mechanics' && presentation?.nodeRoles[node.id] === 'technical') {
        continue;
      }
      repByCanonicalNodeId.set(node.id, node.id);
      visibleLeafNodes.push(node);
    }
  };

  const scopeChildGroups = childrenByParentGroup.get(scopeGroupId) ?? [];
  for (let i = 0; i < scopeChildGroups.length; i++) {
    renderGroupOrExpand(scopeChildGroups[i], i);
  }

  // Direct canonical nodes in scopeGroupId (or ungrouped nodes at overview root)
  for (let i = 0; i < baseVisibleNodes.length; i++) {
    const node = baseVisibleNodes[i];
    const assignedGroupId = directGroupByNodeId.get(node.id);
    const matchesScope =
      scopeGroupId === undefined ? assignedGroupId === undefined : assignedGroupId === scopeGroupId;

    if (matchesScope) {
      if (presentationMode === 'mechanics' && presentation?.nodeRoles[node.id] === 'technical') {
        continue;
      }
      repByCanonicalNodeId.set(node.id, node.id);
      visibleLeafNodes.push(node);
    }
  }

  // Append visible leaf nodes (after subgraphNodes for stable order)
  for (let i = 0; i < visibleLeafNodes.length; i++) {
    const leaf = visibleLeafNodes[i];
    // Strip parentId if its ReactFlow parent is not rendered in this projection
    const parentVisible = leaf.parentId && repByCanonicalNodeId.get(leaf.parentId) === leaf.parentId;
    viewNodes.push(parentVisible ? { ...leaf } : { ...leaf, parentId: undefined });
  }

  // Project canonical edges to visible representatives, strictly separated by pin handle & channelKind
  const viewEdges: Array<TEdge | PresentationEdgeLike> = [];
  const aggBuckets = new Map<
    string,
    {
      source: string;
      sourceHandle?: string;
      target: string;
      targetHandle?: string;
      channelKind: EdgeChannelKind;
      sourcePortLabel?: string;
      targetPortLabel?: string;
      items: AggregatedEdgeItem[];
    }
  >();

  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    const visSource = repByCanonicalNodeId.get(edge.source);
    const visTarget = repByCanonicalNodeId.get(edge.target);

    if (!visSource || !visTarget || visSource === visTarget) continue;

    const isSourceGroup = visSource.startsWith(SUBGRAPH_NODE_PREFIX);
    const isTargetGroup = visTarget.startsWith(SUBGRAPH_NODE_PREFIX);

    if (!isSourceGroup && !isTargetGroup) {
      viewEdges.push({ ...edge });
      continue;
    }

    const channelKind = classifyEdgeChannel(edge);
    let sourceHandle: string | undefined;
    let targetHandle: string | undefined;
    let sourcePortLabel: string | undefined;
    let targetPortLabel: string | undefined;

    if (isSourceGroup) {
      const srcGroupId = visSource.slice(SUBGRAPH_NODE_PREFIX.length);
      const srcPort = resolveGroupPortForEdge(srcGroupId, 'out', channelKind, edge.id, edge.source);
      sourceHandle = srcPort.id;
      sourcePortLabel = srcPort.customLabel ?? srcPort.label;
      markPortConnected(srcGroupId, srcPort.id);
    }
    if (isTargetGroup) {
      const tgtGroupId = visTarget.slice(SUBGRAPH_NODE_PREFIX.length);
      const tgtPort = resolveGroupPortForEdge(tgtGroupId, 'in', channelKind, edge.id, edge.target);
      targetHandle = tgtPort.id;
      targetPortLabel = tgtPort.customLabel ?? tgtPort.label;
      markPortConnected(tgtGroupId, tgtPort.id);
    }

    const bucketKey = `${visSource}::${sourceHandle ?? ''}::${visTarget}::${targetHandle ?? ''}::${channelKind}`;
    let bucket = aggBuckets.get(bucketKey);
    if (!bucket) {
      bucket = {
        source: visSource,
        sourceHandle,
        target: visTarget,
        targetHandle,
        channelKind,
        sourcePortLabel,
        targetPortLabel,
        items: [],
      };
      aggBuckets.set(bucketKey, bucket);
    }
    bucket.items.push(toAggregatedItem(edge, channelKind, nodeMap));
  }

  for (const [bucketKey, bucket] of aggBuckets.entries()) {
    const edgeId = `${AGGREGATED_EDGE_PREFIX}${bucketKey}`;
    aggregatedEdgesById[edgeId] = bucket.items;
    const baseLabel = bucket.sourcePortLabel ?? bucket.targetPortLabel ?? CHANNEL_LABELS[bucket.channelKind];
    viewEdges.push({
      id: edgeId,
      source: bucket.source,
      sourceHandle: bucket.sourceHandle,
      target: bucket.target,
      targetHandle: bucket.targetHandle,
      type: 'aggregated-edge',
      data: {
        channelKind: bucket.channelKind,
        count: bucket.items.length,
        label: bucket.items.length > 1 ? `${baseLabel} ×${bucket.items.length}` : baseLabel,
        sourcePortLabel: bucket.sourcePortLabel,
        targetPortLabel: bucket.targetPortLabel,
      },
    });
  }

  // Optional implicit condition dependencies across visible nodes/groups
  if (showImplicitDependencies) {
    const implicitBuckets = new Map<
      string,
      {
        source: string;
        sourceHandle?: string;
        target: string;
        targetHandle?: string;
        items: AggregatedEdgeItem[];
      }
    >();

    for (let i = 0; i < implicitDependencies.length; i++) {
      const dep = implicitDependencies[i];
      const visSource = repByCanonicalNodeId.get(dep.sourceNodeId);
      const visTarget = repByCanonicalNodeId.get(dep.targetNodeId);
      if (!visSource || !visTarget || visSource === visTarget) continue;

      let sourceHandle: string | undefined;
      let targetHandle: string | undefined;

      if (visSource.startsWith(SUBGRAPH_NODE_PREFIX)) {
        const srcGroupId = visSource.slice(SUBGRAPH_NODE_PREFIX.length);
        const port = ensureDynamicPort(srcGroupId, {
          id: `${srcGroupId}::port::out::implicit_condition`,
          label: 'Чтение условия',
          direction: 'out',
          channelKind: 'implicit_condition',
          internalNodeIds: [dep.sourceNodeId],
          order: 900,
        });
        sourceHandle = port.id;
        markPortConnected(srcGroupId, port.id);
      }
      if (visTarget.startsWith(SUBGRAPH_NODE_PREFIX)) {
        const tgtGroupId = visTarget.slice(SUBGRAPH_NODE_PREFIX.length);
        const port = ensureDynamicPort(tgtGroupId, {
          id: `${tgtGroupId}::port::in::implicit_condition`,
          label: 'Зависимость условия',
          direction: 'in',
          channelKind: 'implicit_condition',
          internalNodeIds: [dep.targetNodeId],
          order: 900,
        });
        targetHandle = port.id;
        markPortConnected(tgtGroupId, port.id);
      }

      const pairKey = `${visSource}::${sourceHandle ?? ''}::${visTarget}::${targetHandle ?? ''}`;
      let bucket = implicitBuckets.get(pairKey);
      if (!bucket) {
        bucket = { source: visSource, sourceHandle, target: visTarget, targetHandle, items: [] };
        implicitBuckets.set(pairKey, bucket);
      }
      bucket.items.push({
        edgeId: dep.edgeId,
        sourceId: dep.sourceNodeId,
        sourceName: dep.sourcePoolName,
        targetId: dep.targetNodeId,
        targetName: getDisplayName(nodeMap.get(dep.targetNodeId), dep.targetNodeId),
        channelKind: 'implicit_condition',
        edgeSubtype: 'conditional',
        conditionValue: dep.conditionExpr,
      });
    }

    for (const [pairKey, bucket] of implicitBuckets.entries()) {
      const edgeId = `${IMPLICIT_EDGE_PREFIX}${pairKey}`;
      aggregatedEdgesById[edgeId] = bucket.items;
      viewEdges.push({
        id: edgeId,
        source: bucket.source,
        sourceHandle: bucket.sourceHandle,
        target: bucket.target,
        targetHandle: bucket.targetHandle,
        type: 'aggregated-edge',
        data: {
          channelKind: 'implicit_condition',
          count: bucket.items.length,
          label:
            bucket.items.length > 1
              ? `Условия ×${bucket.items.length}`
              : `Условие: ${bucket.items[0].sourceName}`,
          isImplicitDependency: true,
        },
      });
    }
  }

  // Finalize sorted dynamic ports and connectedPortIds on every subgraphNode
  for (let i = 0; i < viewNodes.length; i++) {
    const vn = viewNodes[i];
    if (!vn.id.startsWith(SUBGRAPH_NODE_PREFIX)) continue;
    const gid = vn.id.slice(SUBGRAPH_NODE_PREFIX.length);
    const dynPorts = dynamicPortsByGroupId.get(gid);
    const connSet = connectedPortsByGroupId.get(gid);
    if (vn.data) {
      vn.data.ports = sortBlueprintPorts(
        dynPorts ? Array.from(dynPorts.values()) : ((vn.data.ports as PortDefinition[]) ?? [])
      );
      vn.data.connectedPortIds = connSet ? Array.from(connSet) : [];
    }
  }

  // Apply isolated scoped positions (or compute compact layout when missing/incomplete)
  const scopeKey = getProjectionScopeKey(scopeGroupId);
  const savedScopePositions = presentation?.scopedNodePositions?.[scopeKey];
  const hasCompleteSavedLayout = Boolean(
    savedScopePositions && viewNodes.every((vn) => Boolean(savedScopePositions[vn.id]))
  );
  const fallbackLayout = hasCompleteSavedLayout
    ? null
    : computeCompactScopeLayout(
        viewNodes,
        viewEdges,
        scopeGroupId ? groupById.get(scopeGroupId)?.layoutHint : 'free'
      );

  for (let i = 0; i < viewNodes.length; i++) {
    const vn = viewNodes[i];
    vn.position =
      savedScopePositions?.[vn.id] ??
      fallbackLayout?.[vn.id] ??
      vn.position ?? { x: 80, y: 80 };
  }

  // Apply scoped edge waypoints, isolate atomic leaf bend points from Full Graph,
  // and compute parallel wire indices for aggregated edges between the same pair of blocks
  const aggPairBuckets = new Map<string, number[]>();
  for (let i = 0; i < viewEdges.length; i++) {
    const ve = viewEdges[i];
    if (ve.type !== 'aggregated-edge' || ve.source === ve.target) continue;
    const pairKey = ve.source <= ve.target ? `${ve.source}\0${ve.target}` : `${ve.target}\0${ve.source}`;
    let indices = aggPairBuckets.get(pairKey);
    if (!indices) {
      indices = [];
      aggPairBuckets.set(pairKey, indices);
    }
    indices.push(i);
  }
  const aggParallelSlot = new Map<number, { index: number; count: number }>();
  for (const indices of aggPairBuckets.values()) {
    if (indices.length <= 1) continue;
    for (let k = 0; k < indices.length; k++) {
      aggParallelSlot.set(indices[k], { index: k, count: indices.length });
    }
  }

  const savedEdgeWaypoints = presentation?.scopedEdgeWaypoints?.[scopeKey];
  for (let i = 0; i < viewEdges.length; i++) {
    const ve = viewEdges[i];
    const wpCfg = savedEdgeWaypoints?.[ve.id];
    const nextData: Record<string, unknown> = { ...(ve.data ?? {}), scopeKey };

    if (ve.type === 'aggregated-edge') {
      nextData.waypoints = wpCfg?.points ? wpCfg.points.map((p) => ({ x: p.x, y: p.y })) : [];
      if (wpCfg?.pathType) {
        nextData.pathType = wpCfg.pathType;
      }
      const slot = aggParallelSlot.get(i);
      if (slot && slot.count > 1) {
        nextData.parallelIndex = slot.index;
        nextData.parallelCount = slot.count;
      }
    } else {
      nextData.positionHandlers = wpCfg?.points
        ? wpCfg.points.map((p) => ({ x: p.x, y: p.y, active: -1 }))
        : [];
      if (wpCfg?.pathType) {
        nextData.type = wpCfg.pathType;
      }
    }

    viewEdges[i] = { ...ve, data: nextData };
  }

  return {
    viewNodes,
    viewEdges,
    aggregatedEdgesById,
    groupDiagnostics,
    implicitDependencies,
    activeRootGroupId: scopeGroupId,
    isFullGraph: false,
  };
}
