import {
  EdgeChannelKind,
  GraphPresentation,
  GraphViewTab,
  NodeVisualRole,
  PortCustomization,
  PortDefinition,
  PrefixGroupingMode,
  PrefixGroupingRule,
  PrefixSubGroupRule,
  SubgraphGroup,
} from '@tula/shared-types';
import { sortBlueprintPorts } from './port-operations';
import { PresentationEdgeLike, PresentationNodeLike } from './types';

const TECHNICAL_NAME_HINT_RE =
  /(^|_)(ctrl|tok|token|route|router|helper|sync|mux|demux|step|flag|tmp|aux|gate_ctrl)(_|$)/i;

const DRONESTACK_DRONE_NODE_RE =
  /^(L|L1|M|M1|H|H1)_(mode|battery|bat|work|base|go|move|strand|back|ctrl|entry|transition|y|s|charge|distance|dist|wait)(_|$)/i;

const DRONESTACK_SYSTEM_NODE_RE =
  /^(ST_|P0($|_)|station$|OWNER($|_)|TICK($|_)|clock$|FINISH($|_)|START($|_)|Q$|S$)/;

/**
 * Returns true only when the graph clearly contains DroneStack signatures
 * (both DroneStack drone-class nodes and DroneStack station/session/economy markers),
 * preventing false positives on unrelated user graphs.
 */
export function detectDroneStackGraph(nodes: PresentationNodeLike[]): boolean {
  let hasDroneNode = false;
  let hasSystemNode = false;

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.data?.isHiddenInstance) continue;
    const name = typeof n.data?.name === 'string' ? n.data.name.trim() : '';
    const candidates = name ? [n.id, name] : [n.id];

    if (!hasDroneNode && candidates.some((c) => DRONESTACK_DRONE_NODE_RE.test(c))) {
      hasDroneNode = true;
    }
    if (!hasSystemNode && candidates.some((c) => DRONESTACK_SYSTEM_NODE_RE.test(c))) {
      hasSystemNode = true;
    }
    if (hasDroneNode && hasSystemNode) return true;
  }

  return false;
}

const UNIVERSAL_SEP_RE = /[_\-./]+/;

function slugifySegment(rawPrefix: string): string {
  const lower = rawPrefix.trim().toLowerCase();
  const ascii = lower.replace(/[^a-z0-9_-]/g, '');
  if (ascii.length === lower.length && ascii.length > 0) return ascii;
  let hash = 2166136261;
  for (let i = 0; i < lower.length; i++) {
    hash ^= lower.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).slice(0, 6);
  return ascii.length > 0 ? `${ascii}_${hex}` : `u_${hex}`;
}

function formatUniversalPrefixTitle(rawPrefix: string): string {
  const cleaned = rawPrefix.trim();
  if (!cleaned) return rawPrefix;
  // Keep intentional uppercase acronyms/codes like AUTH, PAY, UI, L1
  if (cleaned === cleaned.toUpperCase() && /[A-ZА-ЯЁ]/.test(cleaned)) {
    return cleaned;
  }
  const spaced = cleaned.replace(/[_\-]+/g, ' ').trim();
  if (!spaced) return cleaned;
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

const DRONE_METRIC_STRIP_RE =
  /(^|_)(USE_)?(mode|distance|dist|battery|bat|Y|S|charge|wait)$/i;

const DRONE_SUBGROUP_RULES: PrefixSubGroupRule[] = [
  {
    id: 'sub_dispatch',
    pattern: '(^|_)(MODE_SELECT|JOIN)(_|$)',
    isRegex: true,
    subGroupIdSuffix: 'dispatch',
    subGroupTitle: 'Маршрутизация такта',
    layoutHint: 'zone_left_center_right',
  },
  {
    id: 'sub_base',
    pattern: '(^|_)(BASE|CHARGE\\d*|DEPART)(_|$)',
    isRegex: true,
    subGroupIdSuffix: 'base',
    subGroupTitle: 'База и зарядка',
    layoutHint: 'zone_left_center_right',
  },
  {
    id: 'sub_move',
    pattern: '(^|_)(TRAVEL|GO|MOVE|STAY|STEP|DETOUR)(_|$)',
    isRegex: true,
    subGroupIdSuffix: 'move',
    subGroupTitle: 'Движение',
    layoutHint: 'zone_left_center_right',
  },
  {
    id: 'sub_back',
    pattern: '(^|_)(BACK|RET|RETURN)(_|$)',
    isRegex: true,
    subGroupIdSuffix: 'back',
    subGroupTitle: 'Возвращение',
    layoutHint: 'zone_left_center_right',
  },
  {
    id: 'sub_strand',
    pattern: '(^|_)(STRAND|EVAC|EVACUATE)(_|$)',
    isRegex: true,
    subGroupIdSuffix: 'strand',
    subGroupTitle: 'Эвакуация',
    layoutHint: 'zone_left_center_right',
  },
  {
    id: 'sub_work',
    pattern: '(^|_)(WORK|MINE|PRODUCE|NO_PRODUCTION)(_|$)',
    isRegex: true,
    subGroupIdSuffix: 'work',
    subGroupTitle: 'Добыча',
    layoutHint: 'zone_left_center_right',
  },
];

export const DEFAULT_DRONESTACK_PREFIX_RULES: PrefixGroupingRule[] = [
  {
    id: 'rule_drone_light',
    target: 'both',
    pattern: '^(L|L1)_',
    isRegex: true,
    groupId: 'grp_drone_light',
    groupTitle: 'Лёгкий дрон',
    subGroupRules: DRONE_SUBGROUP_RULES,
    metricStripPattern: DRONE_METRIC_STRIP_RE.source,
    priority: 10,
  },
  {
    id: 'rule_drone_medium',
    target: 'both',
    pattern: '^(M|M1)_',
    isRegex: true,
    groupId: 'grp_drone_medium',
    groupTitle: 'Средний дрон',
    subGroupRules: DRONE_SUBGROUP_RULES,
    metricStripPattern: DRONE_METRIC_STRIP_RE.source,
    priority: 20,
  },
  {
    id: 'rule_drone_heavy',
    target: 'both',
    pattern: '^(H|H1)_',
    isRegex: true,
    groupId: 'grp_drone_heavy',
    groupTitle: 'Тяжёлый дрон',
    subGroupRules: DRONE_SUBGROUP_RULES,
    metricStripPattern: DRONE_METRIC_STRIP_RE.source,
    priority: 30,
  },
  {
    id: 'rule_station',
    target: 'both',
    pattern: '^(ST_|P0($|_)|station$|OWNER($|_)|CLEAR_OWNER($|_)|BEFORE_P0($|_)|STATION_P0($|_)|SELECT_)',
    isRegex: true,
    groupId: 'grp_station',
    groupTitle: 'Зарядная станция',
    priority: 40,
  },
  {
    id: 'rule_session',
    target: 'both',
    pattern: '^(TICK($|_)|clock$|FINISH($|_)|START($|_)|LIMIT($|_)|PREPARE($|_)|END($|_)|SYS_)',
    isRegex: true,
    groupId: 'grp_session',
    groupTitle: 'Игровая сессия',
    priority: 50,
  },
  {
    id: 'rule_economy',
    target: 'both',
    pattern: '^(Q$|S$|charges$|waits$|CHARGES($|_)|WAITS($|_)|ECON_)',
    isRegex: true,
    groupId: 'grp_economy',
    groupTitle: 'Экономика',
    priority: 60,
  },
];

export function classifyEdgeChannel(edge: PresentationEdgeLike): EdgeChannelKind {
  const block = String(edge.data?.edgeBlock ?? '').toLowerCase();
  const subtype = String(edge.data?.edgeSubtype ?? '').toLowerCase();

  if (block === 'trigger' || subtype === 'trigger' || edge.data?.isTrigger === true) {
    return 'trigger';
  }
  if (subtype === 'modifier' || block === 'state') {
    return 'modifier';
  }
  if (
    subtype === 'probabilistic' ||
    typeof edge.data?.probability === 'number' ||
    (typeof edge.data?.probabilityValue === 'string' && edge.data.probabilityValue.trim() !== '')
  ) {
    return 'probabilistic';
  }
  return 'resource';
}

export function classifyNodeVisualRole(
  node: PresentationNodeLike,
  existingRole?: NodeVisualRole
): NodeVisualRole {
  if (existingRole) return existingRole;
  if (node.data?.role === 'technical' || node.data?.role === 'domain') {
    return node.data.role as NodeVisualRole;
  }
  const struct = String(node.data?.struct ?? '').toLowerCase();
  const type = String(node.type ?? '').toLowerCase().replace(/node$/, '');
  const resolvedType = struct || type;

  if (resolvedType === 'trigger' || resolvedType === 'operator') {
    return 'technical';
  }

  const name = typeof node.data?.name === 'string' ? node.data.name : '';
  if (TECHNICAL_NAME_HINT_RE.test(node.id) || TECHNICAL_NAME_HINT_RE.test(name)) {
    return 'technical';
  }

  return 'domain';
}

function isPoolLike(node: PresentationNodeLike): boolean {
  const struct = String(node.data?.struct ?? '').toLowerCase();
  const type = String(node.type ?? '').toLowerCase();
  return struct === 'pool' || type === 'pool' || type === 'poolnode';
}

function isConsumerLike(node: PresentationNodeLike): boolean {
  const struct = String(node.data?.struct ?? '').toLowerCase();
  const type = String(node.type ?? '').toLowerCase();
  return struct === 'consumer' || type === 'consumer' || type === 'consumernode';
}

function isRouterLike(node: PresentationNodeLike): boolean {
  const struct = String(node.data?.struct ?? '').toLowerCase();
  const type = String(node.type ?? '').toLowerCase();
  return (
    struct === 'trigger' ||
    struct === 'gate' ||
    type === 'trigger' ||
    type === 'triggernode' ||
    type === 'gate' ||
    type === 'gatenode'
  );
}

function getCandidateStrings(node: PresentationNodeLike, target: 'id' | 'name' | 'both'): string[] {
  const name = typeof node.data?.name === 'string' ? node.data.name.trim() : '';
  if (target === 'id') return [node.id];
  if (target === 'name') return name ? [name] : [node.id];
  return name ? [node.id, name] : [node.id];
}

function matchesPattern(candidates: string[], pattern: string, isRegex?: boolean): boolean {
  if (isRegex) {
    try {
      const re = new RegExp(pattern);
      return candidates.some((c) => re.test(c));
    } catch {
      return candidates.some((c) => c.startsWith(pattern));
    }
  }
  return candidates.some((c) => c.startsWith(pattern));
}

function inferPortSemanticKeyAndLabel(
  direction: 'in' | 'out',
  channelKind: EdgeChannelKind,
  edge: PresentationEdgeLike,
  nodesById: Map<string, PresentationNodeLike>,
  isChildGroup = false,
  useDroneStackLabels = false
): { semanticKey: string; label: string } {
  if (useDroneStackLabels) {
    const src = nodesById.get(edge.source);
    const tgt = nodesById.get(edge.target);
    const joined = [
      edge.source,
      edge.target,
      String(src?.data?.name ?? ''),
      String(tgt?.data?.name ?? ''),
    ]
      .join(' ')
      .toLowerCase();

    if (channelKind === 'trigger') {
      if (direction === 'in') {
        if (joined.includes('mode_select')) {
          return { semanticKey: 'phase_start', label: 'Запуск фазы' };
        }
        if (joined.includes('join')) {
          return { semanticKey: 'phase_done', label: 'Завершение фаз' };
        }
        if (joined.includes('p0') || joined.includes('owner') || joined.includes('station')) {
          return { semanticKey: 'station_decision', label: 'Решение станции' };
        }
        return { semanticKey: 'exec_in', label: 'Начать обработку' };
      }
      if (joined.includes('mode_select')) {
        return { semanticKey: 'phase_route', label: 'Маршрут фазы' };
      }
      if (joined.includes('finish') || joined.includes('tick') || joined.includes('join')) {
        return { semanticKey: 'exec_done', label: 'Завершено' };
      }
      return { semanticKey: 'exec_out', label: 'Выходной триггер' };
    }

    if (channelKind === 'resource') {
      if (isChildGroup) {
        if (
          joined.includes('_battery') ||
          joined.includes('_bat') ||
          joined.includes('_distance') ||
          joined.includes('_dist') ||
          joined.includes('_mode')
        ) {
          return { semanticKey: 'state_update', label: 'Состояние дрона' };
        }
        if (
          joined.includes('_y') ||
          joined.includes('production') ||
          joined.includes('_s') ||
          joined.includes('strand') ||
          joined.includes('charge') ||
          joined.includes('wait') ||
          /(^|\s)[qs](\s|$)/.test(joined)
        ) {
          return { semanticKey: 'kpi_update', label: 'Показатели и итоги' };
        }
        return direction === 'in'
          ? { semanticKey: 'res_in', label: 'Вход ресурсов' }
          : { semanticKey: 'res_out', label: 'Выход ресурсов' };
      }
      if (joined.includes('_battery') || joined.includes('_bat')) {
        return { semanticKey: 'battery', label: 'Батарея' };
      }
      if (joined.includes('_distance') || joined.includes('_dist')) {
        return { semanticKey: 'distance', label: 'Дистанция' };
      }
      if (joined.includes('_mode')) {
        return { semanticKey: 'mode', label: 'Режим' };
      }
      if (joined.includes('_y') || joined.includes('production') || /(^|\s)q(\s|$)/.test(joined)) {
        return { semanticKey: 'production', label: 'Добыча' };
      }
      if (joined.includes('_s') || joined.includes('strand') || /(^|\s)s(\s|$)/.test(joined)) {
        return { semanticKey: 'strand', label: 'Потери мобильности' };
      }
      if (joined.includes('charge')) {
        return { semanticKey: 'charges', label: 'Зарядки' };
      }
      if (joined.includes('wait')) {
        return { semanticKey: 'waits', label: 'Ожидания' };
      }
      return direction === 'in'
        ? { semanticKey: 'res_in', label: 'Вход ресурсов' }
        : { semanticKey: 'res_out', label: 'Выход ресурсов' };
    }
  }

  // Neutral domain-agnostic labels for arbitrary user graphs
  if (channelKind === 'trigger') {
    return direction === 'in'
      ? { semanticKey: 'exec_in', label: 'Начать обработку' }
      : { semanticKey: 'exec_out', label: 'Выходной триггер' };
  }

  if (channelKind === 'resource') {
    return direction === 'in'
      ? { semanticKey: 'res_in', label: 'Вход ресурсов' }
      : { semanticKey: 'res_out', label: 'Выход ресурсов' };
  }

  if (channelKind === 'modifier') {
    return direction === 'in'
      ? { semanticKey: 'mod_in', label: 'Входящий модификатор' }
      : { semanticKey: 'mod_out', label: 'Модификатор' };
  }

  if (channelKind === 'probabilistic') {
    return direction === 'in'
      ? { semanticKey: 'prob_in', label: 'Вероятностный вход' }
      : { semanticKey: 'prob_out', label: 'Вероятностный переход' };
  }

  return direction === 'in'
    ? { semanticKey: 'in', label: 'Вход' }
    : { semanticKey: 'out', label: 'Выход' };
}

function computeGroupPorts(
  group: SubgraphGroup,
  allGroupsById: Map<string, SubgraphGroup>,
  edges: PresentationEdgeLike[],
  nodesById: Map<string, PresentationNodeLike>,
  portCustomizations: Record<string, PortCustomization> = {},
  useDroneStackLabels = false
): PortDefinition[] {
  // Collect all nodeIds belonging to this group and its descendants
  const memberIds = new Set<string>(group.nodeIds);
  const stack = [group.id];
  while (stack.length > 0) {
    const currentId = stack.pop()!;
    for (const candidate of allGroupsById.values()) {
      if (candidate.parentGroupId === currentId) {
        for (let i = 0; i < candidate.nodeIds.length; i++) {
          memberIds.add(candidate.nodeIds[i]);
        }
        stack.push(candidate.id);
      }
    }
  }

  const buckets = new Map<
    string,
    {
      direction: 'in' | 'out';
      channelKind: EdgeChannelKind;
      semanticKey: string;
      label: string;
      internalNodes: Set<string>;
      internalEdges: Set<string>;
    }
  >();

  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    const srcIn = memberIds.has(edge.source);
    const tgtIn = memberIds.has(edge.target);
    if (srcIn === tgtIn) continue;

    const direction: 'in' | 'out' = tgtIn ? 'in' : 'out';
    const internalNodeId = tgtIn ? edge.target : edge.source;
    const channelKind = classifyEdgeChannel(edge);
    const { semanticKey, label } = inferPortSemanticKeyAndLabel(
      direction,
      channelKind,
      edge,
      nodesById,
      Boolean(group.parentGroupId),
      useDroneStackLabels
    );
    const key = `${direction}::${channelKind}::${semanticKey}`;

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        direction,
        channelKind,
        semanticKey,
        label,
        internalNodes: new Set(),
        internalEdges: new Set(),
      };
      buckets.set(key, bucket);
    }
    bucket.internalNodes.add(internalNodeId);
    bucket.internalEdges.add(edge.id);
  }

  const ports: PortDefinition[] = [];
  let nonExecIdx = 0;
  let execIdx = 0;
  for (const [key, bucket] of buckets.entries()) {
    const portId = `${group.id}::port::${key}`;
    const custom = portCustomizations[portId];
    const defaultOrder = bucket.channelKind === 'trigger' ? execIdx++ : 100 + nonExecIdx++;
    ports.push({
      id: portId,
      label: bucket.label,
      customLabel: custom?.customLabel,
      direction: bucket.direction,
      channelKind: bucket.channelKind,
      internalNodeIds: Array.from(bucket.internalNodes),
      internalEdgeIds: Array.from(bucket.internalEdges),
      order: custom?.order ?? defaultOrder,
      color: custom?.color,
    });
  }

  return sortBlueprintPorts(ports);
}

/**
 * Recalculates Blueprint ports for all groups after manual edits (create, ungroup, reassign),
 * preserving all custom port and group customizations without mutating canonical nodes/edges.
 */
export function recomputePresentationPorts(
  presentation: GraphPresentation,
  nodes: PresentationNodeLike[],
  edges: PresentationEdgeLike[]
): GraphPresentation {
  const nodesById = new Map<string, PresentationNodeLike>();
  const canonicalNodes: PresentationNodeLike[] = [];
  for (let i = 0; i < nodes.length; i++) {
    nodesById.set(nodes[i].id, nodes[i]);
    if (!nodes[i].data?.isHiddenInstance) canonicalNodes.push(nodes[i]);
  }
  const useDroneStackLabels =
    presentation.groupingMode === 'dronestack' ||
    ((presentation.groupingMode ?? 'auto') === 'auto' && detectDroneStackGraph(canonicalNodes));

  const groupsById = new Map<string, SubgraphGroup>();
  for (let i = 0; i < presentation.groups.length; i++) {
    groupsById.set(presentation.groups[i].id, presentation.groups[i]);
  }
  const portCustomizations = presentation.portCustomizations ?? {};
  const nextGroups = presentation.groups.map((g) => ({
    ...g,
    ports: computeGroupPorts(g, groupsById, edges, nodesById, portCustomizations, useDroneStackLabels),
  }));

  return {
    ...presentation,
    groups: nextGroups,
  };
}

export interface GeneratePrefixPresentationOptions {
  rules?: PrefixGroupingRule[];
  mode?: PrefixGroupingMode;
  existingPresentation?: GraphPresentation | null;
}

/**
 * Purely derives hierarchical `GraphPresentation` metadata (groups, views,
 * ports, nodeRoles, and positions) using universal prefix rules (or DroneStack preset
 * when explicitly selected or detected) without mutating canonical `nodes` or `edges`.
 */
export function generatePrefixPresentation(
  nodes: PresentationNodeLike[],
  edges: PresentationEdgeLike[],
  options: GeneratePrefixPresentationOptions = {}
): GraphPresentation {
  const requestedMode: PrefixGroupingMode =
    options.mode ?? options.existingPresentation?.groupingMode ?? 'auto';

  const existingRoles = options.existingPresentation?.nodeRoles ?? {};
  const existingPositions = options.existingPresentation?.groupPositions ?? {};
  const existingViewports = new Map<string, { x: number; y: number; zoom: number }>();
  if (options.existingPresentation?.views) {
    for (const v of options.existingPresentation.views) {
      if (v.viewport) existingViewports.set(v.id, v.viewport);
    }
  }

  const nodesById = new Map<string, PresentationNodeLike>();
  const nodeRoles: Record<string, NodeVisualRole> = {};
  const groupsMap = new Map<string, SubgraphGroup>();
  const matchedNodes = new Set<string>();

  const ensureGroup = (
    id: string,
    title: string,
    parentGroupId?: string,
    layoutHint: SubgraphGroup['layoutHint'] = 'free'
  ): SubgraphGroup => {
    let g = groupsMap.get(id);
    if (!g) {
      g = {
        id,
        title,
        parentGroupId,
        nodeIds: [],
        ports: [],
        collapsedByDefault: true,
        layoutHint,
      };
      groupsMap.set(id, g);
    }
    return g;
  };

  const canonicalNodes: PresentationNodeLike[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.data?.isHiddenInstance) continue;
    canonicalNodes.push(n);
    nodesById.set(n.id, n);
    nodeRoles[n.id] = classifyNodeVisualRole(n, existingRoles[n.id]);
  }

  let rules: PrefixGroupingRule[] = [];
  let useDroneStackLabels = false;
  if (requestedMode === 'universal') {
    rules = [];
    useDroneStackLabels = false;
  } else if (requestedMode === 'dronestack') {
    rules = DEFAULT_DRONESTACK_PREFIX_RULES.slice().sort((a, b) => a.priority - b.priority);
    useDroneStackLabels = true;
  } else if (requestedMode === 'custom') {
    rules = (options.rules ?? options.existingPresentation?.prefixRules ?? [])
      .slice()
      .sort((a, b) => a.priority - b.priority);
    useDroneStackLabels = false;
  } else {
    // 'auto'
    if (options.rules && options.rules.length > 0) {
      rules = options.rules.slice().sort((a, b) => a.priority - b.priority);
      useDroneStackLabels = false;
    } else if (detectDroneStackGraph(canonicalNodes)) {
      rules = DEFAULT_DRONESTACK_PREFIX_RULES.slice().sort((a, b) => a.priority - b.priority);
      useDroneStackLabels = true;
    } else {
      rules = [];
      useDroneStackLabels = false;
    }
  }

  // Pass 1: Explicit prefix rules
  for (let i = 0; i < canonicalNodes.length; i++) {
    const node = canonicalNodes[i];
    for (let r = 0; r < rules.length; r++) {
      const rule = rules[r];
      const candidates = getCandidateStrings(node, rule.target);
      if (!matchesPattern(candidates, rule.pattern, rule.isRegex)) continue;

      const topGroup = ensureGroup(rule.groupId, rule.groupTitle, undefined, 'free');
      matchedNodes.add(node.id);

      // Check metric strip first (pools + USE_* consumers; action converters stay in phases)
      if (rule.metricStripPattern && (isPoolLike(node) || isConsumerLike(node))) {
        const metricRe = new RegExp(rule.metricStripPattern, 'i');
        if (candidates.some((c) => metricRe.test(c))) {
          const metricGroup = ensureGroup(
            `${rule.groupId}_metrics`,
            'Накопители и списание',
            rule.groupId,
            'metric_strip'
          );
          metricGroup.nodeIds.push(node.id);
          break;
        }
      }

      // Check 2nd-level subgroup phase rules
      let assignedSubgroup = false;
      if (rule.subGroupRules && rule.subGroupRules.length > 0) {
        for (let s = 0; s < rule.subGroupRules.length; s++) {
          const subRule = rule.subGroupRules[s];
          if (matchesPattern(candidates, subRule.pattern, subRule.isRegex)) {
            const subGroup = ensureGroup(
              `${rule.groupId}_${subRule.subGroupIdSuffix}`,
              subRule.subGroupTitle,
              rule.groupId,
              subRule.layoutHint ?? 'zone_left_center_right'
            );
            subGroup.nodeIds.push(node.id);
            assignedSubgroup = true;
            break;
          }
        }
      }

      if (!assignedSubgroup) {
        topGroup.nodeIds.push(node.id);
      }
      break;
    }
  }

  // Pass 2: Universal multi-separator prefix grouping (_, -, ., /) for unmatched nodes
  const prefixBuckets = new Map<string, PresentationNodeLike[]>();
  for (let i = 0; i < canonicalNodes.length; i++) {
    const node = canonicalNodes[i];
    if (matchedNodes.has(node.id)) continue;

    const rawName = typeof node.data?.name === 'string' ? node.data.name.trim() : '';
    const raw = rawName && UNIVERSAL_SEP_RE.test(rawName) ? rawName : node.id;
    const parts = raw.split(UNIVERSAL_SEP_RE).filter(Boolean);
    if (parts.length >= 2) {
      const prefix = parts[0];
      let list = prefixBuckets.get(prefix);
      if (!list) {
        list = [];
        prefixBuckets.set(prefix, list);
      }
      list.push(node);
    }
  }

  for (const [prefix, bucketNodes] of prefixBuckets.entries()) {
    if (bucketNodes.length < 2) continue;
    const groupId = `grp_auto_${slugifySegment(prefix)}`;
    const topGroup = ensureGroup(groupId, formatUniversalPrefixTitle(prefix), undefined, 'free');

    // Check 2nd-level segment frequency across _, -, ., /
    const subBuckets = new Map<string, PresentationNodeLike[]>();
    for (let i = 0; i < bucketNodes.length; i++) {
      const n = bucketNodes[i];
      const rawName = typeof n.data?.name === 'string' ? n.data.name.trim() : '';
      const raw = rawName && UNIVERSAL_SEP_RE.test(rawName) ? rawName : n.id;
      const parts = raw.split(UNIVERSAL_SEP_RE).filter(Boolean);
      if (parts.length >= 3 && parts[1].length > 0) {
        const subPrefix = parts[1];
        let subList = subBuckets.get(subPrefix);
        if (!subList) {
          subList = [];
          subBuckets.set(subPrefix, subList);
        }
        subList.push(n);
      }
    }

    const placedInSub = new Set<string>();
    for (const [subPrefix, subNodes] of subBuckets.entries()) {
      if (subNodes.length < 2) continue;
      const subId = `${groupId}_${slugifySegment(subPrefix)}`;
      const subGroup = ensureGroup(subId, formatUniversalPrefixTitle(subPrefix), groupId, 'free');
      for (let i = 0; i < subNodes.length; i++) {
        subGroup.nodeIds.push(subNodes[i].id);
        placedInSub.add(subNodes[i].id);
      }
    }

    const leftover: PresentationNodeLike[] = [];
    for (let i = 0; i < bucketNodes.length; i++) {
      if (!placedInSub.has(bucketNodes[i].id)) {
        leftover.push(bucketNodes[i]);
      }
    }

    // In universal groups that already have phase subgroups, gather direct state pools/consumers into a compact metrics strip
    if (placedInSub.size > 0 && !useDroneStackLabels) {
      const stateNodes = leftover.filter((n) => isPoolLike(n) || isConsumerLike(n));
      if (stateNodes.length >= 2) {
        const metricsGroup = ensureGroup(
          `${groupId}_metrics`,
          'Состояние и ресурсы',
          groupId,
          'metric_strip'
        );
        const stateIds = new Set<string>();
        for (let i = 0; i < stateNodes.length; i++) {
          metricsGroup.nodeIds.push(stateNodes[i].id);
          stateIds.add(stateNodes[i].id);
        }
        for (let i = 0; i < leftover.length; i++) {
          if (!stateIds.has(leftover[i].id)) {
            topGroup.nodeIds.push(leftover[i].id);
          }
        }
        continue;
      }
    }

    for (let i = 0; i < leftover.length; i++) {
      topGroup.nodeIds.push(leftover[i].id);
    }
  }

  // Pass 2.5: Topology Affinity Pass — absorb leftover direct nodes of parent groups
  // that have child subgroups (single-neighbor subgroup absorption + dispatch hub grouping)
  const incidentByNodeId = new Map<string, PresentationEdgeLike[]>();
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    if (edge.source === edge.target) continue;
    let srcList = incidentByNodeId.get(edge.source);
    if (!srcList) {
      srcList = [];
      incidentByNodeId.set(edge.source, srcList);
    }
    srcList.push(edge);
    let tgtList = incidentByNodeId.get(edge.target);
    if (!tgtList) {
      tgtList = [];
      incidentByNodeId.set(edge.target, tgtList);
    }
    tgtList.push(edge);
  }

  for (const parent of Array.from(groupsMap.values())) {
    if (parent.parentGroupId || parent.nodeIds.length === 0) continue;
    const childSubs = Array.from(groupsMap.values()).filter(
      (g) => g.parentGroupId === parent.id
    );
    if (childSubs.length === 0) continue;

    const childGroupByNode = new Map<string, SubgraphGroup>();
    for (let c = 0; c < childSubs.length; c++) {
      const sub = childSubs[c];
      for (let nIdx = 0; nIdx < sub.nodeIds.length; nIdx++) {
        childGroupByNode.set(sub.nodeIds[nIdx], sub);
      }
    }
    const metricStripChild = childSubs.find((c) => c.layoutHint === 'metric_strip');
    const metricPoolIds = new Set<string>(metricStripChild?.nodeIds ?? []);

    const remainingDirect: string[] = [];
    for (let i = 0; i < parent.nodeIds.length; i++) {
      const nid = parent.nodeIds[i];
      const node = nodesById.get(nid);
      if (!node) continue;

      const incEdges = incidentByNodeId.get(nid) ?? [];
      if (metricStripChild && isConsumerLike(node)) {
        const nodeName = String(node.data?.name ?? node.id);
        const connectsMetricPool = incEdges.some((e) => {
          const other = e.source === nid ? e.target : e.source;
          return metricPoolIds.has(other);
        });
        if (connectsMetricPool || /(^|_)USE_/i.test(nodeName)) {
          metricStripChild.nodeIds.push(nid);
          childGroupByNode.set(nid, metricStripChild);
          continue;
        }
      }

      const neighborSubIds = new Set<string>();
      for (let eIdx = 0; eIdx < incEdges.length; eIdx++) {
        const e = incEdges[eIdx];
        const other = e.source === nid ? e.target : e.source;
        const neighborSub = childGroupByNode.get(other);
        if (neighborSub) neighborSubIds.add(neighborSub.id);
      }

      if (neighborSubIds.size === 1) {
        const targetSubId = Array.from(neighborSubIds)[0];
        const targetSub = groupsMap.get(targetSubId);
        if (targetSub) {
          targetSub.nodeIds.push(nid);
          childGroupByNode.set(nid, targetSub);
          continue;
        }
      }

      remainingDirect.push(nid);
    }

    // Group high-fanout router nodes (connecting to >= 2 child subgroups) if no dispatch subgroup exists
    const existingDispatch = groupsMap.get(`${parent.id}_dispatch`);
    if (!existingDispatch && remainingDirect.length >= 2) {
      const routerIds: string[] = [];
      const nonRouterIds: string[] = [];
      for (let i = 0; i < remainingDirect.length; i++) {
        const nid = remainingDirect[i];
        const node = nodesById.get(nid);
        const incEdges = incidentByNodeId.get(nid) ?? [];
        const touchedSubs = new Set<string>();
        for (let eIdx = 0; eIdx < incEdges.length; eIdx++) {
          const e = incEdges[eIdx];
          const other = e.source === nid ? e.target : e.source;
          const neighborSub = childGroupByNode.get(other);
          if (neighborSub) touchedSubs.add(neighborSub.id);
        }
        if (node && isRouterLike(node) && touchedSubs.size >= 2) {
          routerIds.push(nid);
        } else {
          nonRouterIds.push(nid);
        }
      }

      if (routerIds.length >= 2) {
        const dispatchGroup = ensureGroup(
          `${parent.id}_dispatch`,
          'Маршрутизация',
          parent.id,
          'zone_left_center_right'
        );
        dispatchGroup.nodeIds.push(...routerIds);
        parent.nodeIds = nonRouterIds;
      } else {
        parent.nodeIds = remainingDirect;
      }
    } else {
      parent.nodeIds = remainingDirect;
    }
  }

  // Apply persisted user group customizations (titles and accent colors) & compute ports
  const portCustomizations = options.existingPresentation?.portCustomizations ?? {};
  const groupCustomizations = options.existingPresentation?.groupCustomizations ?? {};
  const groups = Array.from(groupsMap.values());
  for (let i = 0; i < groups.length; i++) {
    const customGroup = groupCustomizations[groups[i].id];
    if (customGroup?.customTitle) {
      groups[i].title = customGroup.customTitle;
    }
    if (customGroup?.accentColor) {
      groups[i].accentColor = customGroup.accentColor;
    }
    groups[i].ports = computeGroupPorts(
      groups[i],
      groupsMap,
      edges,
      nodesById,
      portCustomizations,
      useDroneStackLabels
    );
  }

  // Compute grid default positions for top-level groups and child subgroups
  const groupPositions: Record<string, { x: number; y: number }> = { ...existingPositions };
  const childrenByParent = new Map<string, SubgraphGroup[]>();
  const topLevelGroups: SubgraphGroup[] = [];

  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    if (!g.parentGroupId) {
      topLevelGroups.push(g);
    } else {
      let arr = childrenByParent.get(g.parentGroupId);
      if (!arr) {
        arr = [];
        childrenByParent.set(g.parentGroupId, arr);
      }
      arr.push(g);
    }
  }

  const placeGrid = (list: SubgraphGroup[], colWidth: number, rowHeight: number, cols: number) => {
    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      if (!groupPositions[g.id]) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        groupPositions[g.id] = { x: 80 + col * colWidth, y: 80 + row * rowHeight };
      }
    }
  };

  placeGrid(topLevelGroups, 360, 260, 3);
  for (const childList of childrenByParent.values()) {
    placeGrid(childList, 320, 220, 3);
  }

  // Helper: build full groupPath for preserved pinned tabs
  const buildPathForGroup = (gid: string): string[] => {
    const rev: string[] = [];
    let cursor: string | undefined = gid;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      rev.push(cursor);
      cursor = groupsMap.get(cursor)?.parentGroupId;
    }
    return rev.reverse();
  };

  // Generate system tabs by default + preserve user-pinned tabs whose groups still exist
  const pinnedUserViews: GraphViewTab[] = [];
  if (options.existingPresentation?.views) {
    for (let i = 0; i < options.existingPresentation.views.length; i++) {
      const v = options.existingPresentation.views[i];
      if (!v.isSystem && !v.isFullGraph && v.pinned && v.rootGroupId && groupsMap.has(v.rootGroupId)) {
        const g = groupsMap.get(v.rootGroupId)!;
        pinnedUserViews.push({
          ...v,
          title: g.title,
          groupPath: buildPathForGroup(g.id),
          isSystem: false,
          pinned: true,
          ephemeral: false,
        });
      }
    }
  }

  const views: GraphViewTab[] = [
    {
      id: 'tab_overview',
      title: 'Обзор системы',
      rootGroupId: undefined,
      isFullGraph: false,
      isSystem: true,
      pinned: true,
      viewport: existingViewports.get('tab_overview'),
    },
    ...pinnedUserViews,
    {
      id: 'tab_full',
      title: 'Полный граф',
      isFullGraph: true,
      isSystem: true,
      pinned: true,
      viewport: existingViewports.get('tab_full'),
    },
  ];

  return {
    version: 1,
    groups,
    views,
    prefixRules: rules,
    groupingMode: requestedMode,
    nodeRoles,
    groupPositions,
    scopedNodePositions: options.existingPresentation?.scopedNodePositions,
    scopedEdgeWaypoints: options.existingPresentation?.scopedEdgeWaypoints,
    tickBoundary: options.existingPresentation?.tickBoundary,
    instances: options.existingPresentation?.instances,
    portCustomizations: Object.keys(portCustomizations).length > 0 ? portCustomizations : undefined,
    groupCustomizations:
      Object.keys(groupCustomizations).length > 0 ? groupCustomizations : undefined,
  };
}
