import { PresentationNodeLike } from './types';

export type GroupStateBadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface GroupStateBadge {
  id: string;
  label: string;
  tone: GroupStateBadgeTone;
  sourcePoolId: string;
  poolName: string;
  value: number;
}

const DRONE_MODE_MAP: Record<number, { label: string; tone: GroupStateBadgeTone }> = {
  0: { label: 'BASE', tone: 'neutral' },
  1: { label: 'GO', tone: 'info' },
  2: { label: 'WORK', tone: 'success' },
  3: { label: 'BACK', tone: 'warning' },
  4: { label: 'STRAND', tone: 'danger' },
};

function isPoolNodeLike(node: PresentationNodeLike): boolean {
  const struct = String(node.data?.struct ?? '').toLowerCase();
  const type = String(node.type ?? '').toLowerCase();
  return struct === 'pool' || type === 'pool' || type === 'poolnode';
}

function getPoolName(node: PresentationNodeLike): string {
  const rawName = typeof node.data?.name === 'string' ? node.data.name.trim() : '';
  if (rawName) return rawName;
  const rawLabel = typeof node.data?.label === 'string' ? node.data.label.trim() : '';
  if (rawLabel) return rawLabel;
  return node.id;
}

function getValidRange(node: PresentationNodeLike): [number, number] | undefined {
  const rawRange = node.data?.range;
  if (
    Array.isArray(rawRange) &&
    rawRange.length === 2 &&
    typeof rawRange[0] === 'number' &&
    typeof rawRange[1] === 'number' &&
    Number.isFinite(rawRange[0]) &&
    Number.isFinite(rawRange[1]) &&
    rawRange[1] > rawRange[0]
  ) {
    return [rawRange[0], rawRange[1]];
  }
  return undefined;
}

function inferBadgeTone(label: string): GroupStateBadgeTone {
  if (/(strand|fail|dead|error|broken|alarm|critical)/i.test(label)) return 'danger';
  if (/(work|active|run|prod|charge|charging|ready|ok|done)/i.test(label)) return 'success';
  if (/(back|return|wait|queue|low|warn|pause|hold)/i.test(label)) return 'warning';
  if (/(go|move|fly|travel|start|init|dispatch)/i.test(label)) return 'info';
  return 'neutral';
}

function shortFlagLabel(poolName: string): string {
  const stripped = poolName.replace(/^(?:[A-Za-z]+_\d+_|[A-Za-z]+\d+_)/, '');
  return (stripped || poolName).toUpperCase();
}

/**
 * Extracts compact semantic state/mode badges across all descendant pool nodes of a group.
 */
export function extractGroupStateBadges(
  memberNodes: PresentationNodeLike[],
  maxBadges = 3
): GroupStateBadge[] {
  if (!Array.isArray(memberNodes) || memberNodes.length === 0 || maxBadges <= 0) {
    return [];
  }

  interface RankedBadge {
    badge: GroupStateBadge;
    priority: number;
    order: number;
  }

  const candidates: RankedBadge[] = [];

  for (let i = 0; i < memberNodes.length; i++) {
    const node = memberNodes[i];
    if (!node || !isPoolNodeLike(node)) continue;

    const value = Number(node.data?.visualValue ?? node.data?.value ?? 0);
    if (!Number.isFinite(value)) continue;

    const poolName = getPoolName(node);
    const validRange = getValidRange(node);
    const enumValues = Array.isArray(node.data?.enumValues)
      ? (node.data.enumValues as unknown[])
      : undefined;

    if (enumValues && enumValues.length > 0) {
      const idx = Math.round(value);
      if (idx >= 0 && idx < enumValues.length) {
        const label = String(enumValues[idx] ?? '').trim();
        if (label) {
          candidates.push({
            priority: 1,
            order: i,
            badge: {
              id: `${node.id}::enum`,
              label,
              tone: inferBadgeTone(label),
              sourcePoolId: node.id,
              poolName,
              value,
            },
          });
          continue;
        }
      }
    }

    if (/(?:^|_)(mode|state)$/i.test(poolName)) {
      if (validRange && validRange[0] === 0 && validRange[1] === 4) {
        const rounded = Math.round(value);
        const mapped = DRONE_MODE_MAP[rounded];
        if (mapped) {
          candidates.push({
            priority: 1,
            order: i,
            badge: {
              id: `${node.id}::mode`,
              label: mapped.label,
              tone: mapped.tone,
              sourcePoolId: node.id,
              poolName,
              value,
            },
          });
          continue;
        }
      } else if (validRange && validRange[1] - validRange[0] <= 10) {
        candidates.push({
          priority: 2,
          order: i,
          badge: {
            id: `${node.id}::mode`,
            label: `${shortFlagLabel(poolName)}=${Math.round(value)}`,
            tone: 'info',
            sourcePoolId: node.id,
            poolName,
            value,
          },
        });
        continue;
      }
    }

    if (/(?:^|_)owner$/i.test(poolName) && validRange && validRange[0] === 0 && validRange[1] <= 20) {
      const rounded = Math.round(value);
      if (rounded > 0) {
        candidates.push({
          priority: 2,
          order: i,
          badge: {
            id: `${node.id}::owner`,
            label: `OWNER #${rounded}`,
            tone: 'info',
            sourcePoolId: node.id,
            poolName,
            value,
          },
        });
      } else {
        candidates.push({
          priority: 3,
          order: i,
          badge: {
            id: `${node.id}::owner`,
            label: 'IDLE',
            tone: 'neutral',
            sourcePoolId: node.id,
            poolName,
            value,
          },
        });
      }
      continue;
    }

    if (validRange && validRange[0] === 0 && validRange[1] === 1 && value >= 1) {
      const label = shortFlagLabel(poolName);
      const inferred = inferBadgeTone(label);
      candidates.push({
        priority: 2,
        order: i,
        badge: {
          id: `${node.id}::flag`,
          label,
          tone: inferred === 'neutral' ? 'info' : inferred,
          sourcePoolId: node.id,
          poolName,
          value,
        },
      });
    }
  }

  candidates.sort((a, b) => {
    const aDanger = a.badge.tone === 'danger' ? 0 : 1;
    const bDanger = b.badge.tone === 'danger' ? 0 : 1;
    if (aDanger !== bDanger) return aDanger - bDanger;
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.order - b.order;
  });

  return candidates.slice(0, maxBadges).map((c) => c.badge);
}
