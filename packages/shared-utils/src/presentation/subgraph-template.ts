import {
  EdgeChannelKind,
  GraphPresentation,
  GraphViewTab,
  NodeVisualRole,
  Parameter,
  PortDefinition,
  SubgraphGroup,
  SubgraphInstanceMeta,
  SubgraphTemplate,
} from '@tula/shared-types';
import { classifyEdgeChannel, classifyNodeVisualRole } from './prefix-grouping';
import { PresentationEdgeLike, PresentationNodeLike } from './types';

export const DEFAULT_GLOBAL_PROTECTED_NAMES = new Set<string>([
  'OWNER',
  'Q',
  'S',
  'TICK',
  'CHARGES',
  'WAITS',
  'station',
  'clock',
  'FINISH',
  'START',
  'charges',
  'waits',
]);

const CONDITION_RESERVED_WORDS = new Set<string>([
  'and',
  'or',
  'true',
  'false',
  'mod',
  'not',
  'in',
]);

const IDENTIFIER_RE = /[a-zA-Z_][a-zA-Z0-9_]*/g;
const UNSAFE_EXPR_RE = /(\b(window|global|globalThis|process|eval|Function|require|import|fetch)\b|[;={}[\]])/;

export function evaluateDerivedExpression(
  expression: string,
  paramValues: Record<string, number | boolean | string>
): number | boolean | string {
  const trimmed = expression.trim();
  if (Object.prototype.hasOwnProperty.call(paramValues, trimmed)) {
    return paramValues[trimmed];
  }
  if (UNSAFE_EXPR_RE.test(trimmed)) {
    throw new Error(`Unsafe expression in derivedBinding: ${trimmed}`);
  }

  const argNames: string[] = ['min', 'max', 'round', 'floor', 'ceil', 'abs'];
  const argVals: unknown[] = [Math.min, Math.max, Math.round, Math.floor, Math.ceil, Math.abs];

  for (const [key, val] of Object.entries(paramValues)) {
    if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key) && !argNames.includes(key)) {
      argNames.push(key);
      argVals.push(val);
    }
  }

  const fn = new Function(...argNames, `return (${trimmed});`);
  const res = fn(...argVals);
  if (typeof res === 'number') {
    if (!Number.isFinite(res)) return 0;
    return res;
  }
  if (typeof res === 'boolean' || typeof res === 'string') {
    return res;
  }
  return 0;
}

export function rewriteConditionTokens(
  expr: string,
  localNameMap: Map<string, string>,
  protectedGlobals: Set<string> = DEFAULT_GLOBAL_PROTECTED_NAMES
): string {
  return expr.replace(IDENTIFIER_RE, (token) => {
    if (CONDITION_RESERVED_WORDS.has(token.toLowerCase()) || protectedGlobals.has(token)) {
      return token;
    }
    return localNameMap.get(token) ?? token;
  });
}

export const DEFAULT_DRONE_TEMPLATE: SubgraphTemplate = {
  id: 'tpl_drone_v1',
  name: 'Drone',
  version: '1.0.0',
  description:
    'Параметризованный графовый компонент дрона на штатных примитивах Tula (5 фаз, накопители состояния и согласованные формулы расхода/вероятностей).',
  globalPoolNames: Array.from(DEFAULT_GLOBAL_PROTECTED_NAMES),
  paramSchema: [
    { key: 'batteryCapacity', label: 'Ёмкость батареи', group: 'class', type: 'number', defaultValue: 12 },
    { key: 'moveSuccessProb', label: 'Вероятность успешного движения', group: 'class', type: 'number', defaultValue: 0.85 },
    { key: 'productivity', label: 'Коэффициент продуктивности', group: 'class', type: 'number', defaultValue: 2 },
    { key: 'returnThreshold', label: 'Порог возврата', group: 'behavior', type: 'number', defaultValue: 4 },
    { key: 'workIntensity', label: 'Интенсивность работы', group: 'behavior', type: 'number', defaultValue: 2 },
    { key: 'departThreshold', label: 'Порог выезда', group: 'behavior', type: 'number', defaultValue: 8 },
    { key: 'initialMode', label: 'Начальный режим', group: 'initial', type: 'number', defaultValue: 0 },
    { key: 'initialDistance', label: 'Начальное расстояние', group: 'initial', type: 'number', defaultValue: 0 },
    { key: 'initialBattery', label: 'Начальный заряд', group: 'initial', type: 'number', defaultValue: 12 },
  ],
  derivedBindings: [
    { targetNodeRef: 'battery', targetField: 'capacity', expression: 'batteryCapacity' },
    { targetNodeRef: 'battery', targetField: 'initialValue', expression: 'initialBattery' },
    { targetNodeRef: 'battery', targetField: 'value', expression: 'initialBattery' },
    { targetNodeRef: 'mode', targetField: 'initialValue', expression: 'initialMode' },
    { targetNodeRef: 'mode', targetField: 'value', expression: 'initialMode' },
    { targetNodeRef: 'distance', targetField: 'initialValue', expression: 'initialDistance' },
    { targetNodeRef: 'distance', targetField: 'value', expression: 'initialDistance' },
    {
      targetNodeRef: 'e_go_success',
      targetField: 'probability',
      expression: 'round(min(0.99, max(0.05, moveSuccessProb)) * 1000) / 1000',
    },
    {
      targetNodeRef: 'e_go_fail',
      targetField: 'probability',
      expression: 'round((1 - min(0.99, max(0.05, moveSuccessProb))) * 1000) / 1000',
    },
    {
      targetNodeRef: 'e_work_energy',
      targetField: 'value',
      expression: 'max(1, round(workIntensity))',
    },
    {
      targetNodeRef: 'e_work_success',
      targetField: 'probability',
      expression: 'round(max(0.1, min(0.99, 1 - 0.12 * (workIntensity - 1))) * 1000) / 1000',
    },
    {
      targetNodeRef: 'e_work_fail',
      targetField: 'probability',
      expression: 'round((1 - max(0.1, min(0.99, 1 - 0.12 * (workIntensity - 1)))) * 1000) / 1000',
    },
    {
      targetNodeRef: 'e_work_yield',
      targetField: 'value',
      expression: 'max(1, round(productivity * workIntensity))',
    },
    { targetNodeRef: 'param_return_threshold', targetField: 'value', expression: 'returnThreshold' },
    { targetNodeRef: 'param_depart_threshold', targetField: 'value', expression: 'departThreshold' },
    { targetNodeRef: 'param_work_intensity', targetField: 'value', expression: 'workIntensity' },
  ],
  parameters: [
    { id: 'param_return_threshold', name: 'returnThreshold', scope: 'local', type: 'static', value: 4 },
    { id: 'param_depart_threshold', name: 'departThreshold', scope: 'local', type: 'static', value: 8 },
    { id: 'param_work_intensity', name: 'workIntensity', scope: 'local', type: 'static', value: 2 },
  ],
  nodes: [
    {
      id: 'mode',
      type: 'poolNode',
      position: { x: 80, y: 60 },
      data: { struct: 'Pool', name: 'mode', initialValue: 0, value: 0, label: '0', role: 'domain' },
    },
    {
      id: 'distance',
      type: 'poolNode',
      position: { x: 260, y: 60 },
      data: { struct: 'Pool', name: 'distance', initialValue: 0, value: 0, label: '0', role: 'domain' },
    },
    {
      id: 'battery',
      type: 'poolNode',
      position: { x: 440, y: 60 },
      data: { struct: 'Pool', name: 'battery', initialValue: 12, value: 12, capacity: 12, label: '12', role: 'domain' },
    },
    {
      id: 'Y',
      type: 'poolNode',
      position: { x: 620, y: 60 },
      data: { struct: 'Pool', name: 'Y', initialValue: 0, value: 0, label: '0', role: 'domain' },
    },
    {
      id: 'S',
      type: 'poolNode',
      position: { x: 800, y: 60 },
      data: { struct: 'Pool', name: 'S', initialValue: 0, value: 0, label: '0', role: 'domain' },
    },
    {
      id: 'charge',
      type: 'poolNode',
      position: { x: 980, y: 60 },
      data: { struct: 'Pool', name: 'charge', initialValue: 0, value: 0, label: '0', role: 'domain' },
    },
    {
      id: 'wait',
      type: 'poolNode',
      position: { x: 1160, y: 60 },
      data: { struct: 'Pool', name: 'wait', initialValue: 0, value: 0, label: '0', role: 'domain' },
    },
    {
      id: 'ctrl_entry',
      type: 'triggerNode',
      position: { x: 80, y: 240 },
      data: { struct: 'Trigger', name: 'ctrl_entry', role: 'technical' },
    },
    {
      id: 'BASE_charge',
      type: 'converterNode',
      position: { x: 260, y: 240 },
      data: { struct: 'Converter', name: 'BASE_charge', role: 'domain' },
    },
    {
      id: 'GO_move',
      type: 'gateNode',
      position: { x: 460, y: 240 },
      data: { struct: 'Gate', name: 'GO_move', gateType: 'probabilistic', role: 'domain' },
    },
    {
      id: 'WORK_gate',
      type: 'gateNode',
      position: { x: 680, y: 240 },
      data: { struct: 'Gate', name: 'WORK_gate', gateType: 'probabilistic', role: 'domain' },
    },
    {
      id: 'WORK_mine',
      type: 'converterNode',
      position: { x: 900, y: 240 },
      data: { struct: 'Converter', name: 'WORK_mine', role: 'domain' },
    },
    {
      id: 'BACK_ret',
      type: 'gateNode',
      position: { x: 680, y: 400 },
      data: { struct: 'Gate', name: 'BACK_ret', gateType: 'deterministic', role: 'domain' },
    },
    {
      id: 'STRAND_evac',
      type: 'triggerNode',
      position: { x: 460, y: 400 },
      data: { struct: 'Trigger', name: 'STRAND_evac', role: 'technical' },
    },
  ],
  edges: [
    {
      id: 'e_entry_go',
      source: 'ctrl_entry',
      target: 'GO_move',
      data: { edgeBlock: 'trigger', edgeSubtype: 'default' },
    },
    {
      id: 'e_go_success',
      source: 'GO_move',
      target: 'WORK_gate',
      data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.85, value: 1 },
    },
    {
      id: 'e_go_fail',
      source: 'GO_move',
      target: 'STRAND_evac',
      data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.15, value: 1 },
    },
    {
      id: 'e_work_success',
      source: 'WORK_gate',
      target: 'WORK_mine',
      data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.88, value: 1 },
    },
    {
      id: 'e_work_fail',
      source: 'WORK_gate',
      target: 'BACK_ret',
      data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.12, value: 1 },
    },
    {
      id: 'e_work_energy',
      source: 'battery',
      target: 'WORK_mine',
      data: { edgeBlock: 'resource', edgeSubtype: 'default', value: 2 },
    },
    {
      id: 'e_work_yield',
      source: 'WORK_mine',
      target: 'Y',
      data: { edgeBlock: 'resource', edgeSubtype: 'default', value: 4 },
    },
    {
      id: 'e_work_to_back',
      source: 'WORK_mine',
      target: 'BACK_ret',
      data: { edgeBlock: 'trigger', edgeSubtype: 'default' },
    },
    {
      id: 'e_ret_cond',
      source: 'BACK_ret',
      target: 'BASE_charge',
      data: {
        edgeBlock: 'resource',
        edgeSubtype: 'conditional',
        conditionOperator: '==',
        conditionValue: 'battery <= returnThreshold && mode == 2',
        value: 1,
      },
    },
    {
      id: 'e_base_recharge',
      source: 'BASE_charge',
      target: 'battery',
      data: { edgeBlock: 'resource', edgeSubtype: 'default', value: 4 },
    },
    {
      id: 'e_strand_loss',
      source: 'STRAND_evac',
      target: 'S',
      data: { edgeBlock: 'resource', edgeSubtype: 'default', value: 1 },
    },
  ],
  ports: [
    {
      id: 'port_start',
      label: 'Начать обработку',
      direction: 'in',
      channelKind: 'trigger',
      internalNodeIds: ['ctrl_entry'],
    },
    {
      id: 'port_station',
      label: 'Решение станции',
      direction: 'in',
      channelKind: 'trigger',
      internalNodeIds: ['BASE_charge'],
    },
    {
      id: 'port_done',
      label: 'Завершено',
      direction: 'out',
      channelKind: 'trigger',
      internalNodeIds: ['STRAND_evac', 'BASE_charge'],
    },
    {
      id: 'port_production',
      label: 'Добыча',
      direction: 'out',
      channelKind: 'resource',
      internalNodeIds: ['Y'],
    },
    {
      id: 'port_strand',
      label: 'Потери мобильности',
      direction: 'out',
      channelKind: 'resource',
      internalNodeIds: ['S'],
    },
  ],
  subGroups: [
    {
      idSuffix: 'metrics',
      title: 'Накопители состояния',
      nodeRefs: ['mode', 'distance', 'battery', 'Y', 'S', 'charge', 'wait'],
      layoutHint: 'metric_strip',
    },
    {
      idSuffix: 'base',
      title: 'База и зарядка',
      nodeRefs: ['BASE_charge'],
      layoutHint: 'zone_left_center_right',
    },
    {
      idSuffix: 'move',
      title: 'Движение',
      nodeRefs: ['ctrl_entry', 'GO_move'],
      layoutHint: 'zone_left_center_right',
    },
    {
      idSuffix: 'work',
      title: 'Добыча',
      nodeRefs: ['WORK_gate', 'WORK_mine'],
      layoutHint: 'zone_left_center_right',
    },
    {
      idSuffix: 'back',
      title: 'Возвращение',
      nodeRefs: ['BACK_ret'],
      layoutHint: 'zone_left_center_right',
    },
    {
      idSuffix: 'strand',
      title: 'Эвакуация',
      nodeRefs: ['STRAND_evac'],
      layoutHint: 'zone_left_center_right',
    },
  ],
  nodeRoles: {
    ctrl_entry: 'technical',
    STRAND_evac: 'technical',
  },
};

export interface InstantiateSubgraphTemplateOptions {
  template: SubgraphTemplate;
  instancePrefix: string;
  instanceTitle?: string;
  paramValues?: Record<string, number | boolean | string>;
  externalBindings?: Record<string, string>;
  basePosition?: { x: number; y: number };
  existingNodes?: PresentationNodeLike[];
  existingParameters?: Parameter[];
}

export interface InstantiatedSubgraphResult {
  nodes: PresentationNodeLike[];
  edges: PresentationEdgeLike[];
  parameters: Parameter[];
  groups: SubgraphGroup[];
  nodeRoles: Record<string, NodeVisualRole>;
  viewTab: GraphViewTab;
  instanceMeta: SubgraphInstanceMeta;
}

function buildEffectiveParamValues(
  template: SubgraphTemplate,
  overrides: Record<string, number | boolean | string> = {}
): Record<string, number | boolean | string> {
  const effective: Record<string, number | boolean | string> = {};
  for (let i = 0; i < template.paramSchema.length; i++) {
    const p = template.paramSchema[i];
    effective[p.key] = overrides[p.key] !== undefined ? overrides[p.key] : p.defaultValue;
  }
  for (const [k, v] of Object.entries(overrides)) {
    if (effective[k] === undefined) effective[k] = v;
  }
  return effective;
}

function evaluateDerivedMap(
  template: SubgraphTemplate,
  paramValues: Record<string, number | boolean | string>
): Map<string, Record<string, number | boolean | string>> {
  const map = new Map<string, Record<string, number | boolean | string>>();
  for (let i = 0; i < template.derivedBindings.length; i++) {
    const b = template.derivedBindings[i];
    const val = evaluateDerivedExpression(b.expression, paramValues);
    let rec = map.get(b.targetNodeRef);
    if (!rec) {
      rec = {};
      map.set(b.targetNodeRef, rec);
    }
    rec[b.targetField] = val;
  }
  return map;
}

function ensureUniquePrefix(
  rawPrefix: string,
  template: SubgraphTemplate,
  existingNodes: PresentationNodeLike[] = []
): string {
  const sanitized = rawPrefix.trim().replace(/[^a-zA-Z0-9_-]/g, '_') || 'Inst';
  const existingIds = new Set(existingNodes.map((n) => n.id));
  const localIds = template.nodes.map((n) => String(n.id ?? ''));

  let candidate = sanitized;
  let suffix = 2;
  while (localIds.some((lid) => lid && existingIds.has(`${candidate}_${lid}`))) {
    candidate = `${sanitized}_${suffix}`;
    suffix++;
  }
  return candidate;
}

function channelEdgeData(channelKind: EdgeChannelKind): Record<string, unknown> {
  switch (channelKind) {
    case 'trigger':
      return { edgeBlock: 'trigger', edgeSubtype: 'default' };
    case 'modifier':
      return { edgeBlock: 'resource', edgeSubtype: 'modifier', value: 1 };
    case 'probabilistic':
      return { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 1, value: 1 };
    default:
      return { edgeBlock: 'resource', edgeSubtype: 'default', value: 1 };
  }
}

export function instantiateSubgraphTemplate(
  options: InstantiateSubgraphTemplateOptions
): InstantiatedSubgraphResult {
  const {
    template,
    instancePrefix,
    instanceTitle,
    paramValues = {},
    externalBindings = {},
    basePosition = { x: 0, y: 0 },
    existingNodes = [],
  } = options;

  const cleanPrefix = ensureUniquePrefix(instancePrefix, template, existingNodes);
  const groupId = `grp_tpl_${cleanPrefix.toLowerCase()}`;
  const instanceId = `inst_${cleanPrefix}_${Date.now().toString(36)}`;
  const effectiveParams = buildEffectiveParamValues(template, paramValues);
  const derivedByRef = evaluateDerivedMap(template, effectiveParams);
  const protectedGlobals = new Set<string>([
    ...DEFAULT_GLOBAL_PROTECTED_NAMES,
    ...(template.globalPoolNames ?? []),
  ]);

  const nodeIdMap = new Map<string, string>();
  const edgeIdMap = new Map<string, string>();
  const paramIdMap = new Map<string, string>();
  const localNameMap = new Map<string, string>();

  for (let i = 0; i < template.nodes.length; i++) {
    const raw = template.nodes[i];
    const localId = String(raw.id ?? `node_${i}`);
    const newId = `${cleanPrefix}_${localId}`;
    nodeIdMap.set(localId, newId);
    localNameMap.set(localId, newId);

    const rawData = (raw.data ?? {}) as Record<string, unknown>;
    if (typeof rawData.name === 'string' && rawData.name.trim().length > 0) {
      const origName = rawData.name.trim();
      localNameMap.set(origName, `${cleanPrefix}_${origName}`);
    }
  }

  for (let i = 0; i < template.edges.length; i++) {
    const raw = template.edges[i];
    const localId = String(raw.id ?? `edge_${i}`);
    edgeIdMap.set(localId, `${cleanPrefix}_${localId}`);
  }

  const templateParams = template.parameters ?? [];
  for (let i = 0; i < templateParams.length; i++) {
    const p = templateParams[i];
    paramIdMap.set(p.id, `${cleanPrefix}_${p.id}`);
    localNameMap.set(p.name, `${cleanPrefix}_${p.name}`);
  }

  const nodeRoles: Record<string, NodeVisualRole> = {};
  const nodes: PresentationNodeLike[] = template.nodes.map((raw, i) => {
    const localId = String(raw.id ?? `node_${i}`);
    const newId = nodeIdMap.get(localId)!;
    const rawData = { ...((raw.data ?? {}) as Record<string, unknown>) };
    const rawPos = (raw.position as { x: number; y: number } | undefined) ?? { x: i * 160, y: 100 };
    const rawParentId = typeof raw.parentId === 'string' ? raw.parentId : undefined;

    if (typeof rawData.name === 'string' && rawData.name.trim().length > 0) {
      const origName = rawData.name.trim();
      rawData.name = localNameMap.get(origName) ?? `${cleanPrefix}_${origName}`;
    } else {
      rawData.name = newId;
    }

    if (typeof rawData.targetPoolId === 'string' && nodeIdMap.has(rawData.targetPoolId)) {
      rawData.targetPoolId = nodeIdMap.get(rawData.targetPoolId);
    }
    if (typeof rawData.targetNodeId === 'string' && nodeIdMap.has(rawData.targetNodeId)) {
      rawData.targetNodeId = nodeIdMap.get(rawData.targetNodeId);
    }

    const derived = derivedByRef.get(localId);
    if (derived) {
      Object.assign(rawData, derived);
    }
    if (rawData.value !== undefined && (raw.type === 'poolNode' || String(rawData.struct ?? '').toLowerCase() === 'pool')) {
      rawData.label = String(rawData.value);
    }

    rawData.__templateNodeRef = localId;
    rawData.__instanceGroupId = groupId;

    const cloned: PresentationNodeLike = {
      ...raw,
      id: newId,
      parentId: rawParentId ? nodeIdMap.get(rawParentId) ?? rawParentId : undefined,
      position: {
        x: (rawPos.x ?? 0) + basePosition.x,
        y: (rawPos.y ?? 0) + basePosition.y,
      },
      data: rawData,
    };

    const explicitRole = template.nodeRoles?.[localId];
    nodeRoles[newId] = classifyNodeVisualRole(cloned, explicitRole);
    return cloned;
  });

  const edges: PresentationEdgeLike[] = template.edges.map((raw, i) => {
    const localId = String(raw.id ?? `edge_${i}`);
    const newId = edgeIdMap.get(localId)!;
    const rawSource = String(raw.source ?? '');
    const rawTarget = String(raw.target ?? '');
    const rawData = { ...((raw.data ?? {}) as Record<string, unknown>) };

    if (typeof rawData.conditionValue === 'string' && rawData.conditionValue.trim().length > 0) {
      rawData.conditionValue = rewriteConditionTokens(
        rawData.conditionValue,
        localNameMap,
        protectedGlobals
      );
    }
    if (typeof rawData.value === 'string') {
      rawData.value = rewriteConditionTokens(rawData.value, localNameMap, protectedGlobals);
    }
    if (typeof rawData.probabilityValue === 'string') {
      rawData.probabilityValue = rewriteConditionTokens(
        rawData.probabilityValue,
        localNameMap,
        protectedGlobals
      );
    }
    if (typeof rawData.targetPoolId === 'string' && nodeIdMap.has(rawData.targetPoolId)) {
      rawData.targetPoolId = nodeIdMap.get(rawData.targetPoolId);
    }

    const derived = derivedByRef.get(localId);
    if (derived) {
      Object.assign(rawData, derived);
    }

    rawData.__templateEdgeRef = localId;
    rawData.__instanceGroupId = groupId;

    return {
      ...raw,
      id: newId,
      source: nodeIdMap.get(rawSource) ?? rawSource,
      target: nodeIdMap.get(rawTarget) ?? rawTarget,
      data: rawData,
    };
  });

  // External port binding edges
  for (const [portId, externalNodeId] of Object.entries(externalBindings)) {
    if (!externalNodeId) continue;
    const port = template.ports.find((p) => p.id === portId);
    if (!port || port.internalNodeIds.length === 0) continue;
    const internalTarget = nodeIdMap.get(port.internalNodeIds[0]);
    if (!internalTarget) continue;

    const isInbound = port.direction === 'in';
    const source = isInbound ? externalNodeId : internalTarget;
    const target = isInbound ? internalTarget : externalNodeId;

    edges.push({
      id: `${cleanPrefix}_ext_${portId}`,
      source,
      target,
      type: 'positionable-edge',
      data: {
        ...channelEdgeData(port.channelKind),
        __instanceGroupId: groupId,
        __externalPortId: portId,
      },
    });
  }

  const parameters: Parameter[] = templateParams.map((p) => {
    const newId = paramIdMap.get(p.id) ?? `${cleanPrefix}_${p.id}`;
    const newName = localNameMap.get(p.name) ?? `${cleanPrefix}_${p.name}`;
    const derived = derivedByRef.get(p.id);
    if (p.type === 'static') {
      const nextVal =
        derived && typeof derived.value === 'number' ? derived.value : p.value;
      return {
        ...p,
        id: newId,
        name: newName,
        nodeId: p.nodeId ? nodeIdMap.get(p.nodeId) ?? p.nodeId : undefined,
        value: nextVal,
      };
    }
    if (p.type === 'bound') {
      return {
        ...p,
        id: newId,
        name: newName,
        nodeId: p.nodeId ? nodeIdMap.get(p.nodeId) ?? p.nodeId : undefined,
        targetPoolId: nodeIdMap.get(p.targetPoolId) ?? p.targetPoolId,
      };
    }
    return {
      ...p,
      id: newId,
      name: newName,
      nodeId: p.nodeId ? nodeIdMap.get(p.nodeId) ?? p.nodeId : undefined,
      formula: rewriteConditionTokens(p.formula, localNameMap, protectedGlobals),
    };
  });

  // Build hierarchical groups, preserving customLabel / order / color
  const remappedPorts: PortDefinition[] = template.ports.map((p) => ({
    ...p,
    id: `${groupId}::${p.id}`,
    internalNodeIds: p.internalNodeIds.map((nid) => nodeIdMap.get(nid) ?? nid),
    internalEdgeIds: p.internalEdgeIds?.map((eid) => edgeIdMap.get(eid) ?? eid),
  }));

  const assignedToSubgroup = new Set<string>();
  const subGroups: SubgraphGroup[] = (template.subGroups ?? []).map((sg) => {
    const mappedIds = sg.nodeRefs
      .map((ref) => nodeIdMap.get(ref))
      .filter((id): id is string => Boolean(id));
    mappedIds.forEach((id) => assignedToSubgroup.add(id));
    return {
      id: `${groupId}_${sg.idSuffix}`,
      title: sg.title,
      parentGroupId: groupId,
      nodeIds: mappedIds,
      ports: [],
      collapsedByDefault: true,
      layoutHint: sg.layoutHint ?? 'zone_left_center_right',
    };
  });

  const directNodeIds = nodes
    .map((n) => n.id)
    .filter((id) => !assignedToSubgroup.has(id));

  const rootGroup: SubgraphGroup = {
    id: groupId,
    title: instanceTitle?.trim() || `${template.name} (${cleanPrefix})`,
    nodeIds: directNodeIds,
    ports: remappedPorts,
    collapsedByDefault: true,
    layoutHint: 'free',
  };

  const viewTab: GraphViewTab = {
    id: `tab_${groupId}`,
    title: rootGroup.title,
    rootGroupId: groupId,
    isFullGraph: false,
  };

  const instanceMeta: SubgraphInstanceMeta = {
    instanceId,
    groupId,
    templateId: template.id,
    templateVersion: template.version,
    instancePrefix: cleanPrefix,
    paramValues: effectiveParams,
    externalBindings: { ...externalBindings },
    detached: false,
  };

  return {
    nodes,
    edges,
    parameters,
    groups: [rootGroup, ...subGroups],
    nodeRoles,
    viewTab,
    instanceMeta,
  };
}

export interface ReparameterizeSubgraphInstanceOptions<
  TNode extends PresentationNodeLike = PresentationNodeLike,
  TEdge extends PresentationEdgeLike = PresentationEdgeLike,
> {
  nodes: TNode[];
  edges: TEdge[];
  parameters: Parameter[];
  presentation: GraphPresentation;
  groupId: string;
  template: SubgraphTemplate;
  nextParamValues: Record<string, number | boolean | string>;
}

export function reparameterizeSubgraphInstance<
  TNode extends PresentationNodeLike = PresentationNodeLike,
  TEdge extends PresentationEdgeLike = PresentationEdgeLike,
>(options: ReparameterizeSubgraphInstanceOptions<TNode, TEdge>): {
  updated: boolean;
  nodes: TNode[];
  edges: TEdge[];
  parameters: Parameter[];
  presentation: GraphPresentation;
} {
  const { nodes, edges, parameters, presentation, groupId, template, nextParamValues } = options;
  const meta = presentation.instances?.[groupId];
  if (!meta || meta.detached) {
    return { updated: false, nodes, edges, parameters, presentation };
  }

  const effectiveParams = buildEffectiveParamValues(template, {
    ...meta.paramValues,
    ...nextParamValues,
  });
  const derivedByRef = evaluateDerivedMap(template, effectiveParams);
  const prefix = meta.instancePrefix;

  const nextNodes = nodes.map((node) => {
    const isInstanceNode =
      node.data?.__instanceGroupId === groupId || node.id.startsWith(`${prefix}_`);
    if (!isInstanceNode) return node;

    const ref =
      typeof node.data?.__templateNodeRef === 'string'
        ? node.data.__templateNodeRef
        : node.id.slice(prefix.length + 1);
    const derived = derivedByRef.get(ref);
    if (!derived) return node;

    const nextData: Record<string, unknown> = { ...(node.data ?? {}), ...derived };
    if (
      nextData.value !== undefined &&
      (node.type === 'poolNode' || String(nextData.struct ?? '').toLowerCase() === 'pool')
    ) {
      nextData.label = String(nextData.value);
    }
    return { ...node, data: nextData };
  });

  const nextEdges = edges.map((edge) => {
    const isInstanceEdge =
      edge.data?.__instanceGroupId === groupId || edge.id.startsWith(`${prefix}_`);
    if (!isInstanceEdge) return edge;

    const ref =
      typeof edge.data?.__templateEdgeRef === 'string'
        ? edge.data.__templateEdgeRef
        : edge.id.slice(prefix.length + 1);
    const derived = derivedByRef.get(ref);
    if (!derived) return edge;

    return {
      ...edge,
      data: { ...(edge.data ?? {}), ...derived },
    };
  });

  const nextParameters = parameters.map((param) => {
    if (!param.id.startsWith(`${prefix}_`) || param.type !== 'static') return param;
    const ref = param.id.slice(prefix.length + 1);
    const derived = derivedByRef.get(ref);
    if (!derived || typeof derived.value !== 'number') return param;
    return { ...param, value: derived.value };
  });

  const nextPresentation: GraphPresentation = {
    ...presentation,
    instances: {
      ...(presentation.instances ?? {}),
      [groupId]: {
        ...meta,
        templateVersion: template.version,
        paramValues: effectiveParams,
      },
    },
  };

  return {
    updated: true,
    nodes: nextNodes,
    edges: nextEdges,
    parameters: nextParameters,
    presentation: nextPresentation,
  };
}

export interface ExtractSubgraphTemplateOptions {
  nodes: PresentationNodeLike[];
  edges: PresentationEdgeLike[];
  parameters?: Parameter[];
  presentation?: GraphPresentation | null;
  groupId?: string;
  nodeIds?: string[];
  templateName: string;
  templateVersion?: string;
  description?: string;
}

function detectCommonPrefix(ids: string[]): string {
  if (ids.length === 0) return '';
  const counts = new Map<string, number>();
  for (let i = 0; i < ids.length; i++) {
    const idx = ids[i].indexOf('_');
    if (idx > 0) {
      const pref = ids[i].slice(0, idx + 1);
      counts.set(pref, (counts.get(pref) ?? 0) + 1);
    }
  }
  let best = '';
  let bestCount = 0;
  for (const [pref, count] of counts.entries()) {
    if (count > bestCount) {
      best = pref;
      bestCount = count;
    }
  }
  return bestCount >= Math.max(2, Math.ceil(ids.length * 0.5)) ? best : '';
}

export function extractSubgraphTemplate(
  options: ExtractSubgraphTemplateOptions
): SubgraphTemplate {
  const {
    nodes,
    edges,
    parameters = [],
    presentation,
    groupId,
    nodeIds,
    templateName,
    templateVersion = '1.0.0',
    description,
  } = options;

  const memberSet = new Set<string>(nodeIds ?? []);
  if (groupId && presentation) {
    const stack = [groupId];
    while (stack.length > 0) {
      const gid = stack.pop()!;
      const grp = presentation.groups.find((g) => g.id === gid);
      if (!grp) continue;
      grp.nodeIds.forEach((id) => memberSet.add(id));
      presentation.groups.forEach((c) => {
        if (c.parentGroupId === gid) stack.push(c.id);
      });
    }
  }

  const memberNodes = nodes.filter((n) => memberSet.has(n.id) && !n.data?.isHiddenInstance);
  const commonPrefix = detectCommonPrefix(memberNodes.map((n) => n.id));
  const stripPrefix = (val: string): string =>
    commonPrefix && val.startsWith(commonPrefix) ? val.slice(commonPrefix.length) : val;

  const localIdByOrigId = new Map<string, string>();
  const localTokenMap = new Map<string, string>();

  for (let i = 0; i < memberNodes.length; i++) {
    const n = memberNodes[i];
    const localId = stripPrefix(n.id);
    localIdByOrigId.set(n.id, localId);
    localTokenMap.set(n.id, localId);
    if (typeof n.data?.name === 'string' && n.data.name.trim().length > 0) {
      const origName = n.data.name.trim();
      localTokenMap.set(origName, stripPrefix(origName));
    }
  }

  const localParameters: Parameter[] = parameters
    .filter(
      (p) =>
        (p.nodeId && memberSet.has(p.nodeId)) ||
        (commonPrefix && (p.id.startsWith(commonPrefix) || p.name.startsWith(commonPrefix)))
    )
    .map((p) => {
      const strippedId = stripPrefix(p.id);
      const strippedName = stripPrefix(p.name);
      localTokenMap.set(p.name, strippedName);
      localTokenMap.set(p.id, strippedId);
      return {
        ...p,
        id: strippedId,
        name: strippedName,
        nodeId: p.nodeId ? localIdByOrigId.get(p.nodeId) ?? p.nodeId : undefined,
      };
    });

  const minX = memberNodes.reduce((acc, n) => Math.min(acc, n.position?.x ?? 0), Infinity);
  const minY = memberNodes.reduce((acc, n) => Math.min(acc, n.position?.y ?? 0), Infinity);
  const offsetX = Number.isFinite(minX) ? minX : 0;
  const offsetY = Number.isFinite(minY) ? minY : 0;

  const nodeRoles: Record<string, NodeVisualRole> = {};
  const paramSchema: SubgraphTemplate['paramSchema'] = [];
  const derivedBindings: SubgraphTemplate['derivedBindings'] = [];

  const templateNodes = memberNodes.map((n) => {
    const localId = localIdByOrigId.get(n.id)!;
    const rawData = { ...(n.data ?? {}) };
    delete rawData.__templateNodeRef;
    delete rawData.__instanceGroupId;

    if (typeof rawData.name === 'string' && rawData.name.trim().length > 0) {
      rawData.name = stripPrefix(rawData.name.trim());
    }
    if (typeof rawData.targetPoolId === 'string' && localIdByOrigId.has(rawData.targetPoolId)) {
      rawData.targetPoolId = localIdByOrigId.get(rawData.targetPoolId);
    }
    if (typeof rawData.targetNodeId === 'string' && localIdByOrigId.has(rawData.targetNodeId)) {
      rawData.targetNodeId = localIdByOrigId.get(rawData.targetNodeId);
    }

    const isPool = n.type === 'poolNode' || String(rawData.struct ?? '').toLowerCase() === 'pool';
    if (isPool) {
      const initVal = Number(rawData.initialValue ?? rawData.value ?? 0);
      const paramKey = `init_${localId.replace(/[^a-zA-Z0-9_]/g, '_')}`;
      paramSchema.push({
        key: paramKey,
        label: `Начальное: ${String(rawData.name || localId)}`,
        group: 'initial',
        type: 'number',
        defaultValue: initVal,
      });
      derivedBindings.push({
        targetNodeRef: localId,
        targetField: 'initialValue',
        expression: paramKey,
      });
      derivedBindings.push({
        targetNodeRef: localId,
        targetField: 'value',
        expression: paramKey,
      });
    }

    nodeRoles[localId] = classifyNodeVisualRole(n, presentation?.nodeRoles?.[n.id]);

    return {
      ...n,
      id: localId,
      parentId: n.parentId ? localIdByOrigId.get(n.parentId) : undefined,
      position: {
        x: (n.position?.x ?? 0) - offsetX + 60,
        y: (n.position?.y ?? 0) - offsetY + 60,
      },
      data: rawData,
    };
  });

  const templateEdges: Array<Record<string, unknown>> = [];
  const portBuckets = new Map<
    string,
    { direction: 'in' | 'out'; channelKind: EdgeChannelKind; internalNodeIds: Set<string> }
  >();

  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    const srcIn = memberSet.has(e.source);
    const tgtIn = memberSet.has(e.target);

    if (srcIn && tgtIn) {
      const rawData = { ...(e.data ?? {}) };
      delete rawData.__templateEdgeRef;
      delete rawData.__instanceGroupId;
      if (typeof rawData.conditionValue === 'string') {
        rawData.conditionValue = rewriteConditionTokens(
          rawData.conditionValue,
          localTokenMap,
          DEFAULT_GLOBAL_PROTECTED_NAMES
        );
      }
      templateEdges.push({
        ...e,
        id: stripPrefix(e.id),
        source: localIdByOrigId.get(e.source) ?? e.source,
        target: localIdByOrigId.get(e.target) ?? e.target,
        data: rawData,
      });
    } else if (srcIn !== tgtIn) {
      const direction: 'in' | 'out' = tgtIn ? 'in' : 'out';
      const channelKind = classifyEdgeChannel(e);
      const localNodeId = localIdByOrigId.get(tgtIn ? e.target : e.source);
      if (!localNodeId) continue;

      const key = `${direction}::${channelKind}`;
      let bucket = portBuckets.get(key);
      if (!bucket) {
        bucket = { direction, channelKind, internalNodeIds: new Set() };
        portBuckets.set(key, bucket);
      }
      bucket.internalNodeIds.add(localNodeId);
    }
  }

  const existingGroupPorts = groupId && presentation
    ? presentation.groups.find((g) => g.id === groupId)?.ports
    : undefined;

  const ports: PortDefinition[] = [];
  for (const [key, bucket] of portBuckets.entries()) {
    const [direction, channelKind] = key.split('::') as ['in' | 'out', EdgeChannelKind];
    const matchingOrig = existingGroupPorts?.find(
      (ep) =>
        ep.direction === direction &&
        ep.channelKind === channelKind &&
        ep.internalNodeIds.some((nid) => bucket.internalNodeIds.has(localIdByOrigId.get(nid) ?? nid))
    );
    ports.push({
      id: `port_${key.replace('::', '_')}`,
      label: matchingOrig?.label ?? (bucket.direction === 'in' ? `Вход (${bucket.channelKind})` : `Выход (${bucket.channelKind})`),
      customLabel: matchingOrig?.customLabel,
      order: matchingOrig?.order,
      color: matchingOrig?.color,
      direction: bucket.direction,
      channelKind: bucket.channelKind,
      internalNodeIds: Array.from(bucket.internalNodeIds),
    });
  }

  const slug = templateName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'custom';
  return {
    id: `tpl_${slug}_${Date.now().toString(36)}`,
    name: templateName.trim(),
    version: templateVersion,
    description,
    paramSchema,
    derivedBindings,
    nodes: templateNodes,
    edges: templateEdges,
    ports,
    nodeRoles,
    parameters: localParameters,
    globalPoolNames: Array.from(DEFAULT_GLOBAL_PROTECTED_NAMES),
  };
}
