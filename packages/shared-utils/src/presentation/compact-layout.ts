import { PortDefinition, SubgraphGroup } from '@tula/shared-types';
import { PresentationEdgeLike, PresentationNodeLike } from './types';

const SUBGRAPH_PREFIX = 'group::';

/**
 * Returns the canonical storage key for a hierarchical projection scope.
 */
export function getProjectionScopeKey(scopeGroupId?: string): string {
  return scopeGroupId ? `group::${scopeGroupId}` : 'overview';
}

interface NodeDimensions {
  width: number;
  height: number;
  isSubgraph: boolean;
  struct: string;
  label: string;
}

function getNodeDimensions(node: PresentationNodeLike): NodeDimensions {
  const isSubgraph = node.id.startsWith(SUBGRAPH_PREFIX) || node.type === 'subgraphNode';
  const struct = String(node.data?.struct ?? node.type ?? '')
    .toLowerCase()
    .replace(/node$/, '');
  const label = String(node.data?.title ?? node.data?.name ?? node.id);

  if (isSubgraph) {
    const ports = Array.isArray(node.data?.ports) ? (node.data.ports as PortDefinition[]) : [];
    let inCount = 0;
    let outCount = 0;
    for (let i = 0; i < ports.length; i++) {
      const dir = ports[i].direction;
      if (dir === 'in' || dir === 'bidirectional') inCount++;
      if (dir === 'out' || dir === 'bidirectional') outCount++;
    }
    const maxPins = Math.max(inCount, outCount);
    const poolSummaries = Array.isArray(node.data?.poolSummaries) ? node.data.poolSummaries : [];
    return {
      width: 330,
      height: Math.max(150, 96 + maxPins * 26 + (poolSummaries.length > 0 ? 44 : 0)),
      isSubgraph: true,
      struct,
      label,
    };
  }

  return {
    width: 150,
    height: 86,
    isSubgraph: false,
    struct,
    label,
  };
}

/**
 * Computes a deterministic, non-overlapping, compact 2D layout for the nodes visible
 * within a single hierarchical view scope (Overview or a drilled-down subgraph).
 * Never mutates input nodes or edges.
 */
export function computeCompactScopeLayout(
  viewNodes: PresentationNodeLike[],
  viewEdges: PresentationEdgeLike[],
  layoutHint?: SubgraphGroup['layoutHint']
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  if (viewNodes.length === 0) return positions;

  const dimsById = new Map<string, NodeDimensions>();
  for (let i = 0; i < viewNodes.length; i++) {
    dimsById.set(viewNodes[i].id, getNodeDimensions(viewNodes[i]));
  }

  if (layoutHint === 'metric_strip') {
    const cols = Math.min(5, Math.max(1, viewNodes.length));
    for (let i = 0; i < viewNodes.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      positions[viewNodes[i].id] = { x: 80 + col * 200, y: 80 + row * 130 };
    }
    return positions;
  }

  const nodeIds = viewNodes.map((n) => n.id);
  const visibleSet = new Set(nodeIds);
  const orderIdx = new Map(nodeIds.map((id, idx) => [id, idx]));

  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, string[]>();
  const seenEdgePairs = new Set<string>();

  for (let i = 0; i < nodeIds.length; i++) {
    outgoing.set(nodeIds[i], []);
    incoming.set(nodeIds[i], []);
  }

  for (let i = 0; i < viewEdges.length; i++) {
    const e = viewEdges[i];
    if (!visibleSet.has(e.source) || !visibleSet.has(e.target)) continue;
    if (e.source === e.target) continue;
    const key = `${e.source}->${e.target}`;
    if (seenEdgePairs.has(key)) continue;
    seenEdgePairs.add(key);
    outgoing.get(e.source)!.push(e.target);
    incoming.get(e.target)!.push(e.source);
  }

  // Topological order with cycle-breaking (pick remaining node with smallest remaining in-degree)
  const inDeg = new Map<string, number>();
  for (const id of nodeIds) {
    inDeg.set(id, incoming.get(id)!.length);
  }

  const remaining = new Set(nodeIds);
  const topoOrder: string[] = [];
  const dagPreds = new Map<string, string[]>();
  for (const id of nodeIds) dagPreds.set(id, []);

  while (remaining.size > 0) {
    let bestId: string | null = null;
    let bestDeg = Infinity;
    for (const id of remaining) {
      const d = inDeg.get(id) ?? 0;
      if (d < bestDeg) {
        bestDeg = d;
        bestId = id;
        if (d === 0) break;
      }
    }
    if (!bestId) break;
    remaining.delete(bestId);
    topoOrder.push(bestId);

    const outs = outgoing.get(bestId)!;
    for (let i = 0; i < outs.length; i++) {
      const nxt = outs[i];
      if (remaining.has(nxt)) {
        dagPreds.get(nxt)!.push(bestId);
        inDeg.set(nxt, Math.max(0, (inDeg.get(nxt) ?? 0) - 1));
      }
    }
  }

  // Assign longest-path DAG layers
  const layerOf = new Map<string, number>();
  let maxLayer = 0;
  for (let i = 0; i < topoOrder.length; i++) {
    const id = topoOrder[i];
    const preds = dagPreds.get(id)!;
    let layer = 0;
    for (let p = 0; p < preds.length; p++) {
      layer = Math.max(layer, (layerOf.get(preds[p]) ?? 0) + 1);
    }
    layerOf.set(id, layer);
    if (layer > maxLayer) maxLayer = layer;
  }

  // Zone bias for atomic left-center-right subgraphs
  const hasAnySubgraph = viewNodes.some((n) => dimsById.get(n.id)?.isSubgraph);
  if (layoutHint === 'zone_left_center_right' && !hasAnySubgraph && maxLayer >= 1) {
    for (const id of nodeIds) {
      const dim = dimsById.get(id)!;
      if ((dim.struct === 'source' || dim.struct === 'pool') && incoming.get(id)!.length === 0) {
        layerOf.set(id, 0);
      } else if (
        (dim.struct === 'consumer' || dim.struct === 'end') &&
        outgoing.get(id)!.length === 0
      ) {
        layerOf.set(id, maxLayer);
      }
    }
  }

  // Bucket into compacted non-empty layers
  const nonEmptyLayerNums = Array.from(new Set(layerOf.values())).sort((a, b) => a - b);
  const compactLayerIdx = new Map(nonEmptyLayerNums.map((val, idx) => [val, idx]));
  const layers: string[][] = nonEmptyLayerNums.map(() => []);
  for (const id of nodeIds) {
    const cIdx = compactLayerIdx.get(layerOf.get(id) ?? 0) ?? 0;
    layers[cIdx].push(id);
  }

  const isSmallAtomic = viewNodes.length <= 6 && !hasAnySubgraph;
  const colGap = isSmallAtomic ? 50 : 95;
  const rowGap = isSmallAtomic ? 40 : 52;
  const startX = 80;
  const startY = 80;

  // Compute X coordinate per layer from actual max width
  const layerX: number[] = [];
  let cursorX = startX;
  for (let l = 0; l < layers.length; l++) {
    layerX.push(cursorX);
    let maxW = 0;
    for (const id of layers[l]) {
      maxW = Math.max(maxW, dimsById.get(id)!.width);
    }
    cursorX += maxW + colGap;
  }

  // Sort nodes inside each layer via barycenter of already-placed predecessors to minimize crossings
  const yCenterById = new Map<string, number>();
  const layerHeights: number[] = [];

  for (let l = 0; l < layers.length; l++) {
    const ids = layers[l];
    ids.sort((a, b) => {
      const aPreds = dagPreds.get(a)!.filter((p) => yCenterById.has(p));
      const bPreds = dagPreds.get(b)!.filter((p) => yCenterById.has(p));
      if (aPreds.length > 0 || bPreds.length > 0) {
        const aAvg =
          aPreds.length > 0
            ? aPreds.reduce((s, p) => s + yCenterById.get(p)!, 0) / aPreds.length
            : Infinity;
        const bAvg =
          bPreds.length > 0
            ? bPreds.reduce((s, p) => s + yCenterById.get(p)!, 0) / bPreds.length
            : Infinity;
        if (aAvg !== bAvg) return aAvg - bAvg;
      }
      const da = dimsById.get(a)!;
      const db = dimsById.get(b)!;
      if (da.isSubgraph !== db.isSubgraph) return da.isSubgraph ? -1 : 1;
      const lblCmp = da.label.localeCompare(db.label);
      if (lblCmp !== 0) return lblCmp;
      return (orderIdx.get(a) ?? 0) - (orderIdx.get(b) ?? 0);
    });

    let totalH = 0;
    for (let i = 0; i < ids.length; i++) {
      const h = dimsById.get(ids[i])!.height;
      yCenterById.set(ids[i], totalH + h / 2);
      totalH += h + (i < ids.length - 1 ? rowGap : 0);
    }
    layerHeights.push(totalH);
  }

  const maxTotalH = Math.max(...layerHeights, 0);

  for (let l = 0; l < layers.length; l++) {
    const ids = layers[l];
    const x = layerX[l];
    const offsetY = Math.max(0, Math.round((maxTotalH - layerHeights[l]) / 2));
    let cursorY = startY + offsetY;

    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      positions[id] = { x: Math.round(x), y: Math.round(cursorY) };
      cursorY += dimsById.get(id)!.height + rowGap;
    }
  }

  return positions;
}
