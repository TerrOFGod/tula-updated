import {
  DEFAULT_DRONE_TEMPLATE,
  extractSubgraphTemplate,
  instantiateSubgraphTemplate,
  reparameterizeSubgraphInstance,
} from '@tula/shared-utils';
import { GraphPresentation, SubgraphTemplate } from '@tula/shared-types';
import { SimEdge, SimNode } from '@tula/simulation-engine';
import { SimulationService } from '../../modules/simulation/application/simulation.service';

describe('Stage 3 Subgraph Templates & Instantiation', () => {
  describe('Isolation & reference remapping', () => {
    it('instantiates two isolated Drone instances with unique Pools and rewritten conditionValue tokens', () => {
      const tplWithGlobalCondition: SubgraphTemplate = {
        ...DEFAULT_DRONE_TEMPLATE,
        edges: DEFAULT_DRONE_TEMPLATE.edges.map((e) =>
          e.id === 'e_ret_cond'
            ? {
                ...e,
                data: {
                  ...(e.data as Record<string, unknown>),
                  conditionValue: 'battery <= returnThreshold && OWNER == 1 && Q < 50',
                },
              }
            : e
        ),
      };

      const inst1 = instantiateSubgraphTemplate({
        template: tplWithGlobalCondition,
        instancePrefix: 'L1',
        instanceTitle: 'Лёгкий дрон #1',
      });

      const inst2 = instantiateSubgraphTemplate({
        template: tplWithGlobalCondition,
        instancePrefix: 'L1', // deliberately collides to verify automatic prefix deduplication
        instanceTitle: 'Лёгкий дрон #2',
        existingNodes: inst1.nodes,
        existingParameters: inst1.parameters,
      });

      const ids1 = new Set(inst1.nodes.map((n) => n.id));
      const ids2 = new Set(inst2.nodes.map((n) => n.id));
      for (const id of ids1) {
        expect(ids2.has(id)).toBe(false);
      }

      const poolNames1 = new Set(
        inst1.nodes.filter((n) => n.type === 'poolNode').map((n) => n.data?.name)
      );
      const poolNames2 = new Set(
        inst2.nodes.filter((n) => n.type === 'poolNode').map((n) => n.data?.name)
      );
      for (const name of poolNames1) {
        expect(poolNames2.has(name)).toBe(false);
      }

      const retCond1 = inst1.edges.find((e) => e.id === 'L1_e_ret_cond');
      expect(retCond1?.data?.conditionValue).toBe(
        'L1_battery <= L1_returnThreshold && OWNER == 1 && Q < 50'
      );

      const retCond2 = inst2.edges.find((e) => e.id === 'L1_2_e_ret_cond');
      expect(retCond2?.data?.conditionValue).toBe(
        'L1_2_battery <= L1_2_returnThreshold && OWNER == 1 && Q < 50'
      );
    });
  });

  describe('Consistent derived parameterization & detach guard', () => {
    it('consistently updates energy, success probability, and yield when workIntensity changes', () => {
      const inst = instantiateSubgraphTemplate({
        template: DEFAULT_DRONE_TEMPLATE,
        instancePrefix: 'L1',
        externalBindings: { port_production: 'Q' },
      });

      const presentation: GraphPresentation = {
        version: 1,
        groups: inst.groups,
        views: [inst.viewTab],
        prefixRules: [],
        nodeRoles: inst.nodeRoles,
        instances: {
          [inst.instanceMeta.groupId]: inst.instanceMeta,
        },
      };

      const updated = reparameterizeSubgraphInstance({
        nodes: inst.nodes,
        edges: inst.edges,
        parameters: inst.parameters,
        presentation,
        groupId: inst.instanceMeta.groupId,
        template: DEFAULT_DRONE_TEMPLATE,
        nextParamValues: { workIntensity: 4 },
      });

      expect(updated.updated).toBe(true);

      const energyEdge = updated.edges.find((e) => e.id === 'L1_e_work_energy');
      const successEdge = updated.edges.find((e) => e.id === 'L1_e_work_success');
      const failEdge = updated.edges.find((e) => e.id === 'L1_e_work_fail');
      const yieldEdge = updated.edges.find((e) => e.id === 'L1_e_work_yield');
      const extEdge = updated.edges.find((e) => e.id === 'L1_ext_port_production');

      expect(energyEdge?.data?.value).toBe(4);
      expect(successEdge?.data?.probability).toBe(0.64); // 1 - 0.12 * (4 - 1)
      expect(failEdge?.data?.probability).toBe(0.36);
      expect(yieldEdge?.data?.value).toBe(8); // productivity(2) * workIntensity(4)
      expect(extEdge?.target).toBe('Q'); // external bindings preserved

      const workIntParam = updated.parameters.find((p) => p.id === 'L1_param_work_intensity');
      expect(workIntParam?.type === 'static' ? workIntParam.value : undefined).toBe(4);
    });

    it('refuses reparameterization after instance is detached', () => {
      const inst = instantiateSubgraphTemplate({
        template: DEFAULT_DRONE_TEMPLATE,
        instancePrefix: 'L1',
      });

      const detachedPresentation: GraphPresentation = {
        version: 1,
        groups: inst.groups,
        views: [inst.viewTab],
        prefixRules: [],
        nodeRoles: inst.nodeRoles,
        instances: {
          [inst.instanceMeta.groupId]: { ...inst.instanceMeta, detached: true },
        },
      };

      const res = reparameterizeSubgraphInstance({
        nodes: inst.nodes,
        edges: inst.edges,
        parameters: inst.parameters,
        presentation: detachedPresentation,
        groupId: inst.instanceMeta.groupId,
        template: DEFAULT_DRONE_TEMPLATE,
        nextParamValues: { workIntensity: 5 },
      });

      expect(res.updated).toBe(false);
    });
  });

  describe('Extract Template round-trip', () => {
    it('extracts an instantiated group into a reusable template and re-instantiates under M1', () => {
      const instL1 = instantiateSubgraphTemplate({
        template: DEFAULT_DRONE_TEMPLATE,
        instancePrefix: 'L1',
      });

      const presentation: GraphPresentation = {
        version: 1,
        groups: instL1.groups,
        views: [instL1.viewTab],
        prefixRules: [],
        nodeRoles: instL1.nodeRoles,
      };

      const extracted = extractSubgraphTemplate({
        nodes: instL1.nodes,
        edges: instL1.edges,
        parameters: instL1.parameters,
        presentation,
        groupId: instL1.instanceMeta.groupId,
        templateName: 'ExtractedDrone',
        templateVersion: '1.0.1',
      });

      expect(extracted.nodes).toHaveLength(instL1.nodes.length);
      expect(extracted.edges).toHaveLength(instL1.edges.length);

      const instM1 = instantiateSubgraphTemplate({
        template: extracted,
        instancePrefix: 'M1',
      });

      expect(instM1.nodes).toHaveLength(instL1.nodes.length);
      expect(instM1.nodes.every((n) => n.id.startsWith('M1_'))).toBe(true);
      const m1Cond = instM1.edges.find((e) => e.id === 'M1_e_ret_cond');
      expect(m1Cond?.data?.conditionValue).toBe('M1_battery <= M1_returnThreshold && M1_mode == 2');
    });
  });

  describe('Simulation Equivalence: Template vs Manually Expanded Graph', () => {
    it('produces bit-for-bit identical trajectories under the same seed', () => {
      const miniDroneTemplate: SubgraphTemplate = {
        id: 'tpl_mini_drone',
        name: 'MiniDrone',
        version: '1.0.0',
        paramSchema: [
          { key: 'moveProb', label: 'Move prob', group: 'class', type: 'number', defaultValue: 0.7 },
          { key: 'yieldVal', label: 'Yield', group: 'class', type: 'number', defaultValue: 3 },
          { key: 'initBattery', label: 'Battery', group: 'initial', type: 'number', defaultValue: 20 },
        ],
        derivedBindings: [
          { targetNodeRef: 'battery', targetField: 'initialValue', expression: 'initBattery' },
          { targetNodeRef: 'battery', targetField: 'value', expression: 'initBattery' },
          { targetNodeRef: 'e_move_ok', targetField: 'probability', expression: 'moveProb' },
          { targetNodeRef: 'e_move_fail', targetField: 'probability', expression: 'round((1 - moveProb) * 1000) / 1000' },
          { targetNodeRef: 'e_yield', targetField: 'value', expression: 'yieldVal' },
        ],
        nodes: [
          { id: 'battery', type: 'poolNode', position: { x: 0, y: 0 }, data: { struct: 'Pool', name: 'battery', initialValue: 20, value: 20 } },
          { id: 'gate', type: 'gateNode', position: { x: 100, y: 0 }, data: { struct: 'Gate', name: 'gate', gateType: 'probabilistic' } },
          { id: 'work', type: 'poolNode', position: { x: 200, y: 0 }, data: { struct: 'Pool', name: 'work', initialValue: 0, value: 0 } },
          { id: 'idle', type: 'poolNode', position: { x: 200, y: 100 }, data: { struct: 'Pool', name: 'idle', initialValue: 0, value: 0 } },
        ],
        edges: [
          { id: 'e_move_ok', source: 'gate', target: 'work', data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.7, value: 1 } },
          { id: 'e_move_fail', source: 'gate', target: 'idle', data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.3, value: 1 } },
          { id: 'e_yield', source: 'work', target: 'battery', data: { edgeBlock: 'resource', value: 3 } },
        ],
        ports: [
          { id: 'p_in', label: 'In', direction: 'in', channelKind: 'resource', internalNodeIds: ['gate'] },
          { id: 'p_out_w', label: 'OutW', direction: 'out', channelKind: 'trigger', internalNodeIds: ['work'] },
          { id: 'p_out_i', label: 'OutI', direction: 'out', channelKind: 'trigger', internalNodeIds: ['idle'] },
        ],
      };

      const envNodes: SimNode[] = [
        { id: 'START', type: 'pool', data: { struct: 'pool', name: 'START', initialValue: 1, value: 1 } },
        { id: 'FINISH', type: 'source', data: { struct: 'source', name: 'FINISH', distributionType: 'deterministic', generationRate: 1 } },
        { id: 'TICK', type: 'pool', data: { struct: 'pool', name: 'TICK', initialValue: 0, value: 0 } },
      ];
      const envEdges: SimEdge[] = [
        { id: 'e_f_tick', source: 'FINISH', target: 'TICK', data: { edgeBlock: 'resource', value: 1 } },
        { id: 'e_f_start', source: 'FINISH', target: 'START', data: { edgeBlock: 'resource', value: 1 } },
      ];

      // Graph 1: Instantiated from template
      const inst = instantiateSubgraphTemplate({
        template: miniDroneTemplate,
        instancePrefix: 'D1',
        externalBindings: {
          p_in: 'START',
          p_out_w: 'FINISH',
          p_out_i: 'FINISH',
        },
      });
      const tplNodes: SimNode[] = [
        ...envNodes,
        ...inst.nodes.map((n) => ({
          id: n.id,
          type: String(n.data?.struct || n.type || '').replace(/Node$/, '').toLowerCase(),
          data: { ...(n.data ?? {}) },
        })),
      ];
      const tplEdges: SimEdge[] = [
        ...envEdges,
        ...inst.edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          data: { ...(e.data ?? {}) },
        })),
      ];

      // Graph 2: Manually constructed flat graph
      const manualNodes: SimNode[] = [
        ...envNodes,
        { id: 'D1_battery', type: 'pool', data: { struct: 'pool', name: 'D1_battery', initialValue: 20, value: 20 } },
        { id: 'D1_gate', type: 'gate', data: { struct: 'gate', name: 'D1_gate', gateType: 'probabilistic' } },
        { id: 'D1_work', type: 'pool', data: { struct: 'pool', name: 'D1_work', initialValue: 0, value: 0 } },
        { id: 'D1_idle', type: 'pool', data: { struct: 'pool', name: 'D1_idle', initialValue: 0, value: 0 } },
      ];
      const manualEdges: SimEdge[] = [
        ...envEdges,
        { id: 'D1_ext_p_in', source: 'START', target: 'D1_gate', data: { edgeBlock: 'resource', edgeSubtype: 'default', value: 1 } },
        { id: 'D1_e_move_ok', source: 'D1_gate', target: 'D1_work', data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.7, value: 1 } },
        { id: 'D1_e_move_fail', source: 'D1_gate', target: 'D1_idle', data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.3, value: 1 } },
        { id: 'D1_e_yield', source: 'D1_work', target: 'D1_battery', data: { edgeBlock: 'resource', value: 3 } },
        { id: 'D1_ext_p_out_w', source: 'D1_work', target: 'FINISH', data: { edgeBlock: 'trigger', edgeSubtype: 'default' } },
        { id: 'D1_ext_p_out_i', source: 'D1_idle', target: 'FINISH', data: { edgeBlock: 'trigger', edgeSubtype: 'default' } },
      ];

      const service = new SimulationService();
      const rng = { useSeed: true, seed: 777 };

      const resTpl = service.runTicks({ nodes: tplNodes, edges: tplEdges, ticks: 10, rng });
      const resManual = service.runTicks({ nodes: manualNodes, edges: manualEdges, ticks: 10, rng });

      expect(resTpl.ticksExecuted).toBe(10);
      expect(resTpl.data).toEqual(resManual.data);
      expect(resTpl.rngState).toEqual(resManual.rngState);
    });
  });
});
