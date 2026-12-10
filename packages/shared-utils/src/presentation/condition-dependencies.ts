import { ImplicitConditionDependency, Parameter } from '@tula/shared-types';
import { PresentationEdgeLike, PresentationNodeLike } from './types';

const RESERVED_WORDS = new Set(['and', 'or', 'true', 'false', 'mod', 'not', 'in']);
const IDENTIFIER_RE = /[a-zA-Z_][a-zA-Z0-9_]*/g;

function getNodeName(node: PresentationNodeLike): string {
  const rawName = node.data?.name;
  if (typeof rawName === 'string' && rawName.trim().length > 0) {
    return rawName.trim();
  }
  const rawLabel = node.data?.label;
  if (typeof rawLabel === 'string' && rawLabel.trim().length > 0) {
    return rawLabel.trim();
  }
  return node.id;
}

function isPoolLike(node: PresentationNodeLike): boolean {
  const struct = String(node.data?.struct ?? '').toLowerCase();
  const type = String(node.type ?? '').toLowerCase();
  return struct === 'pool' || type === 'pool' || type === 'poolnode';
}

/**
 * Extracts read-only dependencies encoded inside conditional edge expressions
 * (`edge.data.edgeSubtype === 'conditional'` and `edge.data.conditionValue`),
 * mirroring the identifier tokenization in simulation-engine's condition-utils.
 */
export function extractImplicitConditionDependencies(
  nodes: PresentationNodeLike[],
  edges: PresentationEdgeLike[],
  parameters: Parameter[] = []
): ImplicitConditionDependency[] {
  const paramNames = new Set<string>();
  for (let i = 0; i < parameters.length; i++) {
    if (parameters[i].name) {
      paramNames.add(parameters[i].name);
    }
  }

  const nodeByName = new Map<string, PresentationNodeLike>();
  const nodeById = new Map<string, PresentationNodeLike>();

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.data?.isHiddenInstance) continue;
    nodeById.set(n.id, n);
    const name = typeof n.data?.name === 'string' ? n.data.name.trim() : '';
    if (name) {
      const existing = nodeByName.get(name);
      // Prefer Pool nodes when multiple nodes share a display name
      if (!existing || (!isPoolLike(existing) && isPoolLike(n))) {
        nodeByName.set(name, n);
      }
    }
  }

  const result: ImplicitConditionDependency[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    if (edge.data?.edgeSubtype !== 'conditional') continue;
    const expr = edge.data?.conditionValue;
    if (typeof expr !== 'string' || expr.trim().length === 0) continue;

    const matches = expr.match(IDENTIFIER_RE);
    if (!matches || matches.length === 0) continue;

    const seenWords = new Set<string>();
    for (let j = 0; j < matches.length; j++) {
      const word = matches[j];
      if (RESERVED_WORDS.has(word.toLowerCase()) || paramNames.has(word) || seenWords.has(word)) {
        continue;
      }
      seenWords.add(word);

      const matchedNode = nodeByName.get(word) ?? nodeById.get(word);
      if (!matchedNode) continue;

      // Exclude direct self-references on the edge endpoints
      if (matchedNode.id === edge.source || matchedNode.id === edge.target) {
        continue;
      }

      const depKey = `${matchedNode.id}->${edge.source}::${edge.id}`;
      if (seenKeys.has(depKey)) continue;
      seenKeys.add(depKey);

      result.push({
        id: `implicit::${depKey}`,
        sourceNodeId: matchedNode.id,
        sourcePoolName: getNodeName(matchedNode),
        targetNodeId: edge.source,
        edgeId: edge.id,
        conditionExpr: expr,
      });
    }
  }

  return result;
}
