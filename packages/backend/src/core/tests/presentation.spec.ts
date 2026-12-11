import * as fs from 'fs';
import * as path from 'path';
import {
  buildCanvasProjection,
  buildMacroWavePhases,
  buildSparklinePath,
  computeAggregatedEdgeFlow,
  computeCompactScopeLayout,
  computeHeatmapIntensity,
  DEFAULT_DRONE_TEMPLATE,
  detectDroneStackGraph,
  extractGroupStateBadges,
  extractImplicitConditionDependencies,
  extractSubgraphTemplate,
  generatePrefixPresentation,
  getProjectionScopeKey,
  instantiateSubgraphTemplate,
  mergeGroupPorts,
  PresentationEdgeLike,
  PresentationNodeLike,
  recomputePresentationPorts,
  renameGroupPort,
  reorderGroupPort,
  splitGroupPort,
  SUBGRAPH_NODE_PREFIX,
  topologicalSortNodes,
} from '@tula/shared-utils';
import { PortDefinition, TickTraceMicroStep } from '@tula/shared-types';

describe('Stage 1 Presentation & Prefix Grouping', () => {
  describe('topologicalSortNodes', () => {
    it('places ancestors before descendants across 4+ levels and preserves sibling order', () => {
      const nodes = [
        { id: 'lvl4', parentId: 'lvl3' },
        { id: 'lvl2_b', parentId: 'lvl1' },
        { id: 'lvl3', parentId: 'lvl2_a' },
        { id: 'lvl2_a', parentId: 'lvl1' },
        { id: 'lvl1' },
        { id: 'orphan', parentId: 'missing_parent' },
      ];

      const sorted = topologicalSortNodes(nodes);
      const pos = new Map(sorted.map((n, i) => [n.id, i]));

      expect(sorted).toHaveLength(nodes.length);
      expect(pos.get('lvl1')!).toBeLessThan(pos.get('lvl2_a')!);
      expect(pos.get('lvl1')!).toBeLessThan(pos.get('lvl2_b')!);
      expect(pos.get('lvl2_a')!).toBeLessThan(pos.get('lvl3')!);
      expect(pos.get('lvl3')!).toBeLessThan(pos.get('lvl4')!);
      expect(pos.get('lvl2_b')!).toBeLessThan(pos.get('lvl2_a')!);
      expect(pos.has('orphan')).toBe(true);
    });

    it('handles cycles safely without dropping nodes', () => {
      const nodes = [
        { id: 'a', parentId: 'b' },
        { id: 'b', parentId: 'a' },
        { id: 'c' },
      ];

      const sorted = topologicalSortNodes(nodes);
      expect(sorted.map((n) => n.id)).toEqual(['c', 'a', 'b']);
    });
  });

  describe('generatePrefixPresentation', () => {
    it('groups atomic 30-node-style DroneStack into 6 overview blocks without mutating inputs', () => {
      const nodes = [
        { id: 'clock', type: 'poolNode', data: { struct: 'Pool', name: 'clock', value: 0 } },
        { id: 'station', type: 'poolNode', data: { struct: 'Pool', name: 'station', value: 1 } },
        { id: 'L1_mode', type: 'poolNode', data: { struct: 'Pool', name: 'L1_mode', value: 0 } },
        { id: 'L1_battery', type: 'poolNode', data: { struct: 'Pool', name: 'L1_battery', value: 10 } },
        { id: 'L1_transition', type: 'gateNode', data: { struct: 'Gate', name: 'L1_transition' } },
        { id: 'M1_mode', type: 'poolNode', data: { struct: 'Pool', name: 'M1_mode', value: 0 } },
        { id: 'M1_transition', type: 'gateNode', data: { struct: 'Gate', name: 'M1_transition' } },
        { id: 'H1_mode', type: 'poolNode', data: { struct: 'Pool', name: 'H1_mode', value: 0 } },
        { id: 'H1_transition', type: 'gateNode', data: { struct: 'Gate', name: 'H1_transition' } },
        { id: 'Q', type: 'poolNode', data: { struct: 'Pool', name: 'Q', value: 0 } },
        { id: 'S', type: 'poolNode', data: { struct: 'Pool', name: 'S', value: 0 } },
      ];
      const edges = [
        { id: 'e1', source: 'station', target: 'L1_transition', data: { edgeBlock: 'trigger' } },
        { id: 'e2', source: 'L1_transition', target: 'Q', data: { edgeBlock: 'resource', value: 2 } },
      ];

      const snapshotNodes = JSON.stringify(nodes);
      const snapshotEdges = JSON.stringify(edges);

      const presentation = generatePrefixPresentation(nodes, edges);

      expect(JSON.stringify(nodes)).toBe(snapshotNodes);
      expect(JSON.stringify(edges)).toBe(snapshotEdges);

      const topIds = presentation.groups.filter((g) => !g.parentGroupId).map((g) => g.id);
      expect(topIds).toEqual(
        expect.arrayContaining([
          'grp_session',
          'grp_station',
          'grp_drone_light',
          'grp_drone_medium',
          'grp_drone_heavy',
          'grp_economy',
        ])
      );
      expect(presentation.views.map((v) => v.id)).toContain('tab_overview');
      expect(presentation.views.map((v) => v.id)).toContain('tab_full');
    });

    it('groups 139-node-style DroneStack sub-phases and metric strips', () => {
      const nodes = [
        { id: 'TICK', type: 'poolNode', data: { struct: 'Pool', name: 'TICK', value: 0 } },
        { id: 'FINISH', type: 'triggerNode', data: { struct: 'Trigger', name: 'FINISH' } },
        { id: 'ST_P0', type: 'gateNode', data: { struct: 'Gate', name: 'ST_P0' } },
        { id: 'L_battery', type: 'poolNode', data: { struct: 'Pool', name: 'L_battery', value: 8 } },
        { id: 'L_BASE_charge', type: 'converterNode', data: { struct: 'Converter', name: 'L_BASE_charge' } },
        { id: 'L_GO_step', type: 'gateNode', data: { struct: 'Gate', name: 'L_GO_step' } },
        { id: 'L_WORK_mine', type: 'converterNode', data: { struct: 'Converter', name: 'L_WORK_mine' } },
        { id: 'L_BACK_ret', type: 'gateNode', data: { struct: 'Gate', name: 'L_BACK_ret' } },
        { id: 'L_STRAND_evac', type: 'triggerNode', data: { struct: 'Trigger', name: 'L_STRAND_evac' } },
        { id: 'Q', type: 'poolNode', data: { struct: 'Pool', name: 'Q', value: 0 } },
      ];
      const edges = [
        { id: 'e_trig', source: 'ST_P0', target: 'L_BASE_charge', data: { edgeBlock: 'trigger' } },
        { id: 'e_prod', source: 'L_WORK_mine', target: 'Q', data: { edgeBlock: 'resource', value: 1 } },
        { id: 'e_prob', source: 'L_GO_step', target: 'L_WORK_mine', data: { edgeSubtype: 'probabilistic', probability: 0.8 } },
      ];

      const presentation = generatePrefixPresentation(nodes, edges);
      const lightChildren = presentation.groups.filter((g) => g.parentGroupId === 'grp_drone_light');

      expect(lightChildren.map((g) => g.id)).toEqual(
        expect.arrayContaining([
          'grp_drone_light_metrics',
          'grp_drone_light_base',
          'grp_drone_light_move',
          'grp_drone_light_work',
          'grp_drone_light_back',
          'grp_drone_light_strand',
        ])
      );
      expect(presentation.nodeRoles['FINISH']).toBe('technical');
      expect(presentation.nodeRoles['L_STRAND_evac']).toBe('technical');
      expect(presentation.nodeRoles['L_battery']).toBe('domain');
    });

    it('falls back to generic underscore prefix grouping for arbitrary graphs', () => {
      const nodes = [
        { id: 'AUTH_login', type: 'poolNode', data: { name: 'AUTH_login' } },
        { id: 'AUTH_token', type: 'poolNode', data: { name: 'AUTH_token' } },
        { id: 'PAY_card', type: 'poolNode', data: { name: 'PAY_card' } },
        { id: 'PAY_invoice', type: 'poolNode', data: { name: 'PAY_invoice' } },
      ];

      const presentation = generatePrefixPresentation(nodes, []);
      expect(presentation.groups.map((g) => g.title)).toEqual(
        expect.arrayContaining(['AUTH', 'PAY'])
      );
    });
  });

  describe('extractImplicitConditionDependencies', () => {
    it('extracts cross-pool reads from conditionValue while ignoring keywords, params, and self-refs', () => {
      const nodes = [
        { id: 'ST_P0', type: 'gateNode', data: { struct: 'Gate', name: 'ST_P0' } },
        { id: 'OWNER', type: 'poolNode', data: { struct: 'Pool', name: 'OWNER', value: 0 } },
        { id: 'L1_mode', type: 'poolNode', data: { struct: 'Pool', name: 'L1_mode', value: 0 } },
        { id: 'L1_battery', type: 'poolNode', data: { struct: 'Pool', name: 'L1_battery', value: 4 } },
      ];
      const edges = [
        {
          id: 'e_cond',
          source: 'ST_P0',
          target: 'OWNER',
          data: {
            edgeSubtype: 'conditional',
            conditionValue: 'L1_mode == 0 && L1_battery < thresholdParam and true',
          },
        },
      ];

      const deps = extractImplicitConditionDependencies(nodes, edges, [
        { id: 'p1', name: 'thresholdParam', scope: 'global', type: 'static', value: 5 },
      ]);

      expect(deps).toHaveLength(2);
      expect(deps.map((d) => d.sourceNodeId).sort()).toEqual(['L1_battery', 'L1_mode']);
      expect(deps.every((d) => d.targetNodeId === 'ST_P0')).toBe(true);
    });
  });

  describe('buildCanvasProjection', () => {
    const nodes: PresentationNodeLike[] = [
      { id: 'ST_P0', type: 'gateNode', data: { struct: 'Gate', name: 'ST_P0' } },
      { id: 'L_ctrl', type: 'triggerNode', data: { struct: 'Trigger', name: 'L_ctrl' } },
      { id: 'L_battery', type: 'poolNode', data: { struct: 'Pool', name: 'L_battery', value: 12 } },
      { id: 'L_WORK_mine', type: 'converterNode', data: { struct: 'Converter', name: 'L_WORK_mine' } },
      { id: 'Q', type: 'poolNode', data: { struct: 'Pool', name: 'Q', value: 7 } },
    ];
    const edges: PresentationEdgeLike[] = [
      { id: 'e_trig', source: 'ST_P0', target: 'L_ctrl', data: { edgeBlock: 'trigger' } },
      { id: 'e_res', source: 'ST_P0', target: 'L_battery', data: { edgeBlock: 'resource', value: 1 } },
      { id: 'e_prob', source: 'ST_P0', target: 'L_WORK_mine', data: { edgeSubtype: 'probabilistic', probability: 0.5 } },
      { id: 'e_tech_out', source: 'L_ctrl', target: 'L_WORK_mine', data: { edgeBlock: 'trigger' } },
      {
        id: 'e_cond',
        source: 'ST_P0',
        target: 'L_WORK_mine',
        data: { edgeSubtype: 'conditional', conditionValue: 'Q < 10' },
      },
    ];
    const presentation = generatePrefixPresentation(nodes, edges);

    it('keeps distinct channelKind edges separate on collapsed overview blocks', () => {
      const proj = buildCanvasProjection({
        nodes,
        edges,
        presentation,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });

      const betweenStationAndLight = proj.viewEdges.filter(
        (e) =>
          e.source === `${SUBGRAPH_NODE_PREFIX}grp_station` &&
          e.target === `${SUBGRAPH_NODE_PREFIX}grp_drone_light`
      );
      const distinctKinds = Array.from(
        new Set(betweenStationAndLight.map((e) => e.data?.channelKind))
      ).sort();
      expect(distinctKinds).toEqual(['probabilistic', 'resource', 'trigger']);
      // Two resource edges targeting different internal semantic pins stay on separate targetHandles
      const resourceWires = betweenStationAndLight.filter((e) => e.data?.channelKind === 'resource');
      expect(new Set(resourceWires.map((e) => (e as any).targetHandle)).size).toBe(resourceWires.length);
    });

    it('projects implicit condition dependencies when showImplicitDependencies is enabled', () => {
      const proj = buildCanvasProjection({
        nodes,
        edges,
        presentation,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: true,
      });

      const implicitEdges = proj.viewEdges.filter(
        (e) => e.data?.channelKind === 'implicit_condition'
      );
      expect(implicitEdges).toHaveLength(1);
      expect(implicitEdges[0].source).toBe(`${SUBGRAPH_NODE_PREFIX}grp_economy`);
      expect(implicitEdges[0].target).toBe(`${SUBGRAPH_NODE_PREFIX}grp_station`);
    });

    it('bridges technical nodes in mechanics mode without mutating canonical nodes or edges', () => {
      const snapNodes = JSON.stringify(nodes);
      const snapEdges = JSON.stringify(edges);

      const proj = buildCanvasProjection({
        nodes,
        edges,
        presentation,
        activeTabId: 'tab_full',
        breadcrumbGroupIds: [],
        presentationMode: 'mechanics',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });

      expect(JSON.stringify(nodes)).toBe(snapNodes);
      expect(JSON.stringify(edges)).toBe(snapEdges);
      expect(proj.viewNodes.some((n) => n.id === 'L_ctrl')).toBe(false);
      expect(
        proj.viewEdges.some(
          (e) => e.source === 'ST_P0' && e.target === 'L_WORK_mine' && e.data?.isMechanicsBridge
        )
      ).toBe(true);
    });

    it('bubbles deadlock and failed verification diagnostics to collapsed ancestor groups', () => {
      const nodesWithProblem = nodes.map((n) =>
        n.id === 'L_WORK_mine' ? { ...n, data: { ...n.data, deadlocked: true } } : n
      );

      const proj = buildCanvasProjection({
        nodes: nodesWithProblem,
        edges,
        presentation,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
        autoVerificationResults: {
          L_battery: [{ satisfied: false, message: 'Battery depleted' }],
        },
      });

      const lightDiag = proj.groupDiagnostics['grp_drone_light'];
      expect(lightDiag.deadlockedCount).toBe(1);
      expect(lightDiag.failedVerificationCount).toBe(1);
      expect(lightDiag.firstProblemNodeId).toBeDefined();
    });
  });

  describe('Blueprint Pins, Handle Projection & Custom Port Naming', () => {
    const bpNodes: PresentationNodeLike[] = [
      { id: 'ST_P0', type: 'gateNode', data: { struct: 'Gate', name: 'ST_P0' } },
      { id: 'L1_entry', type: 'triggerNode', data: { struct: 'Trigger', name: 'L1_entry' } },
      { id: 'L1_Y', type: 'poolNode', data: { struct: 'Pool', name: 'L1_Y', value: 0 } },
      { id: 'L1_S', type: 'poolNode', data: { struct: 'Pool', name: 'L1_S', value: 0 } },
      { id: 'L1_charge', type: 'poolNode', data: { struct: 'Pool', name: 'L1_charge', value: 0 } },
      { id: 'L1_done', type: 'triggerNode', data: { struct: 'Trigger', name: 'L1_done' } },
      { id: 'Q', type: 'poolNode', data: { struct: 'Pool', name: 'Q', value: 0 } },
      { id: 'S', type: 'poolNode', data: { struct: 'Pool', name: 'S', value: 0 } },
      { id: 'CHARGES', type: 'poolNode', data: { struct: 'Pool', name: 'CHARGES', value: 0 } },
      { id: 'FINISH', type: 'triggerNode', data: { struct: 'Trigger', name: 'FINISH' } },
    ];
    const bpEdges: PresentationEdgeLike[] = [
      { id: 'e_st', source: 'ST_P0', target: 'L1_entry', data: { edgeBlock: 'trigger' } },
      { id: 'e_q', source: 'L1_Y', target: 'Q', data: { edgeBlock: 'resource', value: 2 } },
      { id: 'e_s', source: 'L1_S', target: 'S', data: { edgeBlock: 'resource', value: 1 } },
      { id: 'e_c', source: 'L1_charge', target: 'CHARGES', data: { edgeBlock: 'resource', value: 1 } },
      { id: 'e_fin', source: 'L1_done', target: 'FINISH', data: { edgeBlock: 'trigger' } },
    ];

    it('generates granular semantic ports and assigns exact sourceHandle/targetHandle in projection', () => {
      const pres = generatePrefixPresentation(bpNodes, bpEdges);
      const lightGroup = pres.groups.find((g) => g.id === 'grp_drone_light')!;
      const labels = lightGroup.ports.map((p) => p.label);

      expect(labels).toEqual(
        expect.arrayContaining([
          'Решение станции',
          'Завершено',
          'Добыча',
          'Потери мобильности',
          'Зарядки',
        ])
      );

      const proj = buildCanvasProjection({
        nodes: bpNodes,
        edges: bpEdges,
        presentation: pres,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });

      const lightViewNode = proj.viewNodes.find(
        (n) => n.id === `${SUBGRAPH_NODE_PREFIX}grp_drone_light`
      )!;
      const viewPorts = lightViewNode.data?.ports as PortDefinition[];
      const connectedIds = lightViewNode.data?.connectedPortIds as string[];

      // Exec trigger ports must sort above resource ports
      expect(viewPorts[0].channelKind).toBe('trigger');
      expect(connectedIds.length).toBe(5);

      const qWire = proj.viewEdges.find(
        (e) =>
          e.source === `${SUBGRAPH_NODE_PREFIX}grp_drone_light` &&
          e.target === `${SUBGRAPH_NODE_PREFIX}grp_economy` &&
          viewPorts.find((p) => p.id === (e as any).sourceHandle)?.label === 'Добыча'
      );
      expect(qWire).toBeDefined();
      expect((qWire as any).sourceHandle).toBeDefined();
      expect((qWire as any).targetHandle).toBeDefined();
    });

    it('persists custom port names across re-grouping and supports reorder, split, and merge without touching canonical graph', () => {
      const snapNodes = JSON.stringify(bpNodes);
      const snapEdges = JSON.stringify(bpEdges);

      let pres = generatePrefixPresentation(bpNodes, bpEdges);
      const lightGroup = pres.groups.find((g) => g.id === 'grp_drone_light')!;
      const prodPort = lightGroup.ports.find((p) => p.label === 'Добыча')!;

      // Rename
      pres = renameGroupPort(pres, 'grp_drone_light', prodPort.id, 'Руда (Добыча)');
      expect(
        pres.groups.find((g) => g.id === 'grp_drone_light')!.ports.find((p) => p.id === prodPort.id)?.customLabel
      ).toBe('Руда (Добыча)');

      // Re-run prefix grouping: customLabel must survive!
      const regrouped = generatePrefixPresentation(bpNodes, bpEdges, { existingPresentation: pres });
      expect(
        regrouped.groups.find((g) => g.id === 'grp_drone_light')!.ports.find((p) => p.id === prodPort.id)?.customLabel
      ).toBe('Руда (Добыча)');

      // Reorder
      const afterReorder = reorderGroupPort(regrouped, 'grp_drone_light', prodPort.id, 1);
      const reorderedOutRes = afterReorder.groups
        .find((g) => g.id === 'grp_drone_light')!
        .ports.filter((p) => p.direction === 'out' && p.channelKind !== 'trigger');
      expect(reorderedOutRes[0].id).not.toBe(prodPort.id);

      // Merge & Split
      const strandPort = afterReorder.groups
        .find((g) => g.id === 'grp_drone_light')!
        .ports.find((p) => p.label === 'Потери мобильности')!;
      const merged = mergeGroupPorts(afterReorder, 'grp_drone_light', prodPort.id, strandPort.id);
      const mergedPort = merged.groups
        .find((g) => g.id === 'grp_drone_light')!
        .ports.find((p) => p.id === prodPort.id)!;
      expect(mergedPort.internalNodeIds).toEqual(expect.arrayContaining(['L1_Y', 'L1_S']));

      const split = splitGroupPort(merged, 'grp_drone_light', prodPort.id, 'L1_S', 'Потери (выделенный)');
      const splitPorts = split.groups.find((g) => g.id === 'grp_drone_light')!.ports;
      const customSplitPort = splitPorts.find((p) => p.customLabel === 'Потери (выделенный)');
      expect(customSplitPort).toBeDefined();
      expect(customSplitPort!.internalNodeIds).toEqual(['L1_S']);

      // Verify projection produces separate wires for the split handles
      const projAfterSplit = buildCanvasProjection({
        nodes: bpNodes,
        edges: bpEdges,
        presentation: split,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      expect(
        projAfterSplit.viewEdges.some((e) => (e as any).sourceHandle === customSplitPort!.id)
      ).toBe(true);

      expect(JSON.stringify(bpNodes)).toBe(snapNodes);
      expect(JSON.stringify(bpEdges)).toBe(snapEdges);
    });

    it('preserves customLabel and order through extractSubgraphTemplate and instantiateSubgraphTemplate', () => {
      const inst = instantiateSubgraphTemplate({
        template: DEFAULT_DRONE_TEMPLATE,
        instancePrefix: 'L1',
      });
      let pres: any = {
        version: 1,
        groups: inst.groups,
        views: [inst.viewTab],
        prefixRules: [],
        nodeRoles: inst.nodeRoles,
      };
      const prodPort = inst.groups[0].ports.find((p) => p.id.includes('port_production'))!;
      pres = renameGroupPort(pres, inst.instanceMeta.groupId, prodPort.id, 'Экспорт руды');

      const extracted = extractSubgraphTemplate({
        nodes: inst.nodes,
        edges: [
          ...inst.edges,
          { id: 'ext_y', source: 'L1_Y', target: 'Q', data: { edgeBlock: 'resource', value: 1 } },
        ],
        parameters: inst.parameters,
        presentation: pres,
        groupId: inst.instanceMeta.groupId,
        templateName: 'CustomPinDrone',
      });

      const extractedOutRes = extracted.ports.find(
        (p) => p.direction === 'out' && p.channelKind === 'resource'
      );
      expect(extractedOutRes?.customLabel).toBe('Экспорт руды');

      const reInst = instantiateSubgraphTemplate({
        template: extracted,
        instancePrefix: 'M1',
      });
      expect(
        reInst.groups[0].ports.some((p) => p.customLabel === 'Экспорт руды')
      ).toBe(true);
    });
  });

  describe('Compact Scoped Layout, Clean Drone Hierarchy & Custom Tab Pinning', () => {
    const stockPath = path.resolve(
      __dirname,
      '../../../../../tests/DroneStack_M1-balanced_TULA_stock.json'
    );
    const stockGraph = JSON.parse(fs.readFileSync(stockPath, 'utf8')) as {
      nodes: PresentationNodeLike[];
      edges: PresentationEdgeLike[];
    };

    it('projects grp_session into a compact bounding box without mutating canonical Full Graph coordinates', () => {
      const snapNodes = JSON.stringify(stockGraph.nodes);
      const pres = generatePrefixPresentation(stockGraph.nodes, stockGraph.edges);

      const sessionProj = buildCanvasProjection({
        nodes: stockGraph.nodes,
        edges: stockGraph.edges,
        presentation: pres,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: ['grp_session'],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });

      expect(sessionProj.viewNodes).toHaveLength(6);
      const xs = sessionProj.viewNodes.map((n) => n.position?.x ?? 0);
      const ys = sessionProj.viewNodes.map((n) => n.position?.y ?? 0);
      const dx = Math.max(...xs) - Math.min(...xs);
      const dy = Math.max(...ys) - Math.min(...ys);
      expect(dx).toBeLessThanOrEqual(650);
      expect(dy).toBeLessThanOrEqual(350);

      // Canonical node positions in Full Graph remain completely unchanged
      const fullProj = buildCanvasProjection({
        nodes: stockGraph.nodes,
        edges: stockGraph.edges,
        presentation: pres,
        activeTabId: 'tab_full',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      const finishFull = fullProj.viewNodes.find((n) => n.id === 'FINISH');
      expect(finishFull?.position?.y).toBe(3900);
      expect(JSON.stringify(stockGraph.nodes)).toBe(snapNodes);

      // Custom scoped drag position overrides only that scope
      const scopeKey = getProjectionScopeKey('grp_session');
      const customPres = {
        ...pres,
        scopedNodePositions: {
          [scopeKey]: {
            ...computeCompactScopeLayout(sessionProj.viewNodes, sessionProj.viewEdges),
            START: { x: 111, y: 222 },
          },
        },
      };
      const updatedSessionProj = buildCanvasProjection({
        nodes: stockGraph.nodes,
        edges: stockGraph.edges,
        presentation: customPres,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: ['grp_session'],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      expect(updatedSessionProj.viewNodes.find((n) => n.id === 'START')?.position).toEqual({
        x: 111,
        y: 222,
      });
    });

    it('eliminates dangling nodes in drones (7 clean subgroups each, <= 30 wires) and ungrouped nodes on Overview', () => {
      const pres = generatePrefixPresentation(stockGraph.nodes, stockGraph.edges);

      const topGroups = pres.groups.filter((g) => !g.parentGroupId);
      expect(topGroups.map((g) => g.id).sort()).toEqual([
        'grp_drone_heavy',
        'grp_drone_light',
        'grp_drone_medium',
        'grp_economy',
        'grp_session',
        'grp_station',
      ]);
      expect(pres.groups.some((g) => g.id === 'grp_auto_select')).toBe(false);

      // Zero ungrouped canonical nodes across the entire 139-node model
      const groupedIds = new Set(pres.groups.flatMap((g) => g.nodeIds));
      const ungrouped = stockGraph.nodes.filter((n) => !groupedIds.has(n.id));
      expect(ungrouped).toHaveLength(0);

      // All three drones have 0 dangling direct atomic nodes and all 7 phase subgroups
      for (const droneId of ['grp_drone_light', 'grp_drone_medium', 'grp_drone_heavy']) {
        const parent = pres.groups.find((g) => g.id === droneId)!;
        const children = pres.groups.filter((g) => g.parentGroupId === droneId);
        expect(parent.nodeIds).toHaveLength(0);
        expect(children.map((c) => c.id).sort()).toEqual([
          `${droneId}_back`,
          `${droneId}_base`,
          `${droneId}_dispatch`,
          `${droneId}_metrics`,
          `${droneId}_move`,
          `${droneId}_strand`,
          `${droneId}_work`,
        ]);
      }

      const lightProj = buildCanvasProjection({
        nodes: stockGraph.nodes,
        edges: stockGraph.edges,
        presentation: pres,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: ['grp_drone_light'],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      expect(lightProj.viewNodes).toHaveLength(7);
      expect(lightProj.viewNodes.every((n) => n.id.startsWith(SUBGRAPH_NODE_PREFIX))).toBe(true);
      expect(lightProj.viewEdges.length).toBeLessThanOrEqual(30);
    });

    it('defaults to only Overview and Full Graph system tabs and preserves user-pinned nested tabs across regrouping', () => {
      const initial = generatePrefixPresentation(stockGraph.nodes, stockGraph.edges);
      expect(initial.views.map((v) => v.id)).toEqual(['tab_overview', 'tab_full']);
      expect(initial.views.every((v) => v.isSystem && v.pinned)).toBe(true);

      const withPinnedNested = {
        ...initial,
        views: [
          initial.views[0],
          {
            id: 'tab_grp_drone_light_move',
            title: 'Движение',
            rootGroupId: 'grp_drone_light_move',
            groupPath: ['grp_drone_light', 'grp_drone_light_move'],
            isFullGraph: false,
            isSystem: false,
            pinned: true,
            ephemeral: false,
          },
          initial.views[1],
        ],
      };

      const regrouped = generatePrefixPresentation(stockGraph.nodes, stockGraph.edges, {
        existingPresentation: withPinnedNested,
      });
      expect(regrouped.views.map((v) => v.id)).toEqual([
        'tab_overview',
        'tab_grp_drone_light_move',
        'tab_full',
      ]);
      const preserved = regrouped.views.find((v) => v.id === 'tab_grp_drone_light_move')!;
      expect(preserved.pinned).toBe(true);
      expect(preserved.groupPath).toEqual(['grp_drone_light', 'grp_drone_light_move']);
    });

    it('applies universal Topology Affinity pass to absorb unprefixed helper/consumer nodes in non-DroneStack graphs', () => {
      const nodes: PresentationNodeLike[] = [
        { id: 'BOT_MOVE_start', type: 'triggerNode', data: { struct: 'Trigger', name: 'BOT_MOVE_start' } },
        { id: 'BOT_MOVE_exec', type: 'converterNode', data: { struct: 'Converter', name: 'BOT_MOVE_exec' } },
        { id: 'BOT_WORK_start', type: 'triggerNode', data: { struct: 'Trigger', name: 'BOT_WORK_start' } },
        { id: 'BOT_WORK_exec', type: 'converterNode', data: { struct: 'Converter', name: 'BOT_WORK_exec' } },
        // Unprefixed stage helper connected solely to MOVE subgroup
        { id: 'BOT_step_calc', type: 'gateNode', data: { struct: 'Gate', name: 'BOT_step_calc' } },
        // Unprefixed high-fanout routers touching both MOVE and WORK
        { id: 'BOT_alpha', type: 'triggerNode', data: { struct: 'Trigger', name: 'BOT_alpha' } },
        { id: 'BOT_omega', type: 'triggerNode', data: { struct: 'Trigger', name: 'BOT_omega' } },
      ];
      const edges: PresentationEdgeLike[] = [
        { id: 'e1', source: 'BOT_alpha', target: 'BOT_MOVE_start', data: { edgeBlock: 'trigger' } },
        { id: 'e2', source: 'BOT_alpha', target: 'BOT_WORK_start', data: { edgeBlock: 'trigger' } },
        { id: 'e3', source: 'BOT_MOVE_start', target: 'BOT_step_calc', data: { edgeBlock: 'trigger' } },
        { id: 'e4', source: 'BOT_step_calc', target: 'BOT_MOVE_exec', data: { edgeBlock: 'trigger' } },
        { id: 'e5', source: 'BOT_MOVE_exec', target: 'BOT_omega', data: { edgeBlock: 'trigger' } },
        { id: 'e6', source: 'BOT_WORK_exec', target: 'BOT_omega', data: { edgeBlock: 'trigger' } },
      ];

      const pres = generatePrefixPresentation(nodes, edges);
      const moveSub = pres.groups.find((g) => g.id === 'grp_auto_bot_move')!;
      const dispatchSub = pres.groups.find((g) => g.id === 'grp_auto_bot_dispatch')!;
      const botParent = pres.groups.find((g) => g.id === 'grp_auto_bot')!;

      expect(moveSub.nodeIds).toContain('BOT_step_calc');
      expect(dispatchSub.nodeIds.sort()).toEqual(['BOT_alpha', 'BOT_omega']);
      expect(botParent.nodeIds).toHaveLength(0);
    });

    it('projects scopedEdgeWaypoints, parallel wire slots, and isolates atomic edge bend points from Full Graph', () => {
      const atomicNodes: PresentationNodeLike[] = [
        { id: 'START', type: 'poolNode', data: { struct: 'Pool', name: 'START', value: 1 } },
        { id: 'LIMIT', type: 'gateNode', data: { struct: 'Gate', name: 'LIMIT' } },
        { id: 'L1_mode', type: 'poolNode', data: { struct: 'Pool', name: 'L1_mode', value: 0 } },
        { id: 'L1_work', type: 'converterNode', data: { struct: 'Converter', name: 'L1_work' } },
      ];
      const atomicEdges: PresentationEdgeLike[] = [
        {
          id: 'e_sess',
          source: 'START',
          target: 'LIMIT',
          type: 'positionable-edge',
          data: {
            edgeBlock: 'resource',
            type: 'bezier',
            positionHandlers: [{ x: 999, y: 3800, active: -1 }],
          },
        },
        {
          id: 'e_res_out',
          source: 'LIMIT',
          target: 'L1_work',
          data: { edgeBlock: 'resource', value: 1 },
        },
        {
          id: 'e_trig_out',
          source: 'LIMIT',
          target: 'L1_mode',
          data: { edgeBlock: 'trigger' },
        },
      ];
      const snapEdges = JSON.stringify(atomicEdges);

      const pres = generatePrefixPresentation(atomicNodes, atomicEdges);
      const overviewProj = buildCanvasProjection({
        nodes: atomicNodes,
        edges: atomicEdges,
        presentation: pres,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });

      const parallelWires = overviewProj.viewEdges.filter(
        (e) =>
          e.source === `${SUBGRAPH_NODE_PREFIX}grp_session` &&
          e.target === `${SUBGRAPH_NODE_PREFIX}grp_drone_light`
      );
      expect(parallelWires.length).toBe(2);
      expect(parallelWires.every((e) => e.data?.scopeKey === 'overview')).toBe(true);
      expect(parallelWires.every((e) => Number(e.data?.parallelCount) === 2)).toBe(true);
      expect(new Set(parallelWires.map((e) => e.data?.parallelIndex)).size).toBe(2);

      // Attach scoped waypoints & pathType on both Overview aggregated wire and grp_session atomic edge
      const targetAggId = parallelWires[0].id;
      const presWithBends = {
        ...pres,
        scopedEdgeWaypoints: {
          overview: {
            [targetAggId]: {
              points: [
                { x: 250, y: 120 },
                { x: 350, y: 180 },
              ],
              pathType: 'smoothstep' as const,
            },
          },
          [getProjectionScopeKey('grp_session')]: {
            e_sess: {
              points: [{ x: 180, y: 95 }],
              pathType: 'straight' as const,
            },
          },
        },
      };

      const overviewAfter = buildCanvasProjection({
        nodes: atomicNodes,
        edges: atomicEdges,
        presentation: presWithBends,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      const bentAgg = overviewAfter.viewEdges.find((e) => e.id === targetAggId)!;
      expect(bentAgg.data?.pathType).toBe('smoothstep');
      expect(bentAgg.data?.waypoints).toEqual([
        { x: 250, y: 120 },
        { x: 350, y: 180 },
      ]);

      const sessAfter = buildCanvasProjection({
        nodes: atomicNodes,
        edges: atomicEdges,
        presentation: presWithBends,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: ['grp_session'],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      const sessEdge = sessAfter.viewEdges.find((e) => e.id === 'e_sess')!;
      expect(sessEdge.data?.scopeKey).toBe('group::grp_session');
      expect(sessEdge.data?.type).toBe('straight');
      expect(sessEdge.data?.positionHandlers).toEqual([{ x: 180, y: 95, active: -1 }]);

      // Full graph preserves original canonical bend points
      const fullAfter = buildCanvasProjection({
        nodes: atomicNodes,
        edges: atomicEdges,
        presentation: presWithBends,
        activeTabId: 'tab_full',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      const fullEdge = fullAfter.viewEdges.find((e) => e.id === 'e_sess')!;
      expect(fullEdge.data?.positionHandlers).toEqual([{ x: 999, y: 3800, active: -1 }]);

      // Regrouping preserves scopedEdgeWaypoints and canonical edges remain unmutated
      const regrouped = generatePrefixPresentation(atomicNodes, atomicEdges, {
        existingPresentation: presWithBends,
      });
      expect(regrouped.scopedEdgeWaypoints).toEqual(presWithBends.scopedEdgeWaypoints);
      expect(JSON.stringify(atomicEdges)).toBe(snapEdges);
    });

    it('avoids false DroneStack classification on generic graphs with START/END/LIMIT/Q/S/L_shop and Cyrillic prefixes', () => {
      const rpgNodes: PresentationNodeLike[] = [
        { id: 'START', type: 'poolNode', data: { struct: 'Pool', name: 'START', value: 1 } },
        { id: 'END', type: 'consumerNode', data: { struct: 'Consumer', name: 'END' } },
        { id: 'LIMIT', type: 'gateNode', data: { struct: 'Gate', name: 'LIMIT' } },
        { id: 'Q', type: 'poolNode', data: { struct: 'Pool', name: 'Q', value: 0 } },
        { id: 'S', type: 'poolNode', data: { struct: 'Pool', name: 'S', value: 0 } },
        { id: 'L_shop', type: 'poolNode', data: { struct: 'Pool', name: 'L_shop', value: 10 } },
        { id: 'M_quest', type: 'poolNode', data: { struct: 'Pool', name: 'M_quest', value: 2 } },
        { id: 'combat_attack', type: 'converterNode', data: { struct: 'Converter', name: 'combat_attack' } },
        { id: 'combat_defend', type: 'converterNode', data: { struct: 'Converter', name: 'combat_defend' } },
        { id: 'ui-hud-hp', type: 'poolNode', data: { struct: 'Pool', name: 'ui-hud-hp', value: 100 } },
        { id: 'ui-hud-mana', type: 'poolNode', data: { struct: 'Pool', name: 'ui-hud-mana', value: 50 } },
        { id: 'cyr1', type: 'poolNode', data: { struct: 'Pool', name: 'Дрон_а' } },
        { id: 'cyr2', type: 'poolNode', data: { struct: 'Pool', name: 'Дрон_б' } },
        { id: 'cyr3', type: 'poolNode', data: { struct: 'Pool', name: 'База_а' } },
        { id: 'cyr4', type: 'poolNode', data: { struct: 'Pool', name: 'База_б' } },
      ];
      const rpgEdges: PresentationEdgeLike[] = [
        { id: 'e_rpg_1', source: 'combat_attack', target: 'ui-hud-hp', data: { edgeBlock: 'resource', value: 5 } },
      ];

      expect(detectDroneStackGraph(rpgNodes)).toBe(false);

      const pres = generatePrefixPresentation(rpgNodes, rpgEdges, { mode: 'auto' });
      const groupIds = pres.groups.map((g) => g.id);
      expect(groupIds).not.toContain('grp_session');
      expect(groupIds).not.toContain('grp_economy');
      expect(groupIds).not.toContain('grp_drone_light');

      expect(pres.groups.find((g) => g.id === 'grp_auto_combat')?.title).toBe('Combat');
      expect(pres.groups.find((g) => g.id === 'grp_auto_ui')?.title).toBe('Ui');
      expect(pres.groups.find((g) => g.id === 'grp_auto_ui_hud')?.title).toBe('Hud');

      // Equal-length Cyrillic prefixes do not collide
      const cyrGroups = pres.groups.filter((g) => g.title === 'Дрон' || g.title === 'База');
      expect(cyrGroups).toHaveLength(2);
      expect(new Set(cyrGroups.map((g) => g.id)).size).toBe(2);

      // Port labels stay neutral (no DroneStack domain jargon)
      const uiGroup = pres.groups.find((g) => g.id === 'grp_auto_ui')!;
      expect(uiGroup.ports[0].label).toBe('Вход ресурсов');
    });

    it('supports explicit universal mode on DroneStack, custom rules, persistent groupCustomizations, and recomputePresentationPorts', () => {
      // Explicit universal mode on DroneStack ignores DroneStack preset
      const univ = generatePrefixPresentation(stockGraph.nodes, stockGraph.edges, {
        mode: 'universal',
      });
      expect(univ.groupingMode).toBe('universal');
      expect(univ.groups.some((g) => g.id === 'grp_drone_light')).toBe(false);
      expect(univ.groups.some((g) => g.title === 'L1')).toBe(true);
      expect(univ.groups.some((g) => g.title === 'M1')).toBe(true);

      // Custom rules mode
      const customNodes: PresentationNodeLike[] = [
        { id: 'INV_gold', type: 'poolNode', data: { struct: 'Pool', name: 'INV_gold', value: 10 } },
        { id: 'INV_gems', type: 'poolNode', data: { struct: 'Pool', name: 'INV_gems', value: 5 } },
        { id: 'OUT_sink', type: 'consumerNode', data: { struct: 'Consumer', name: 'OUT_sink' } },
      ];
      const customEdges: PresentationEdgeLike[] = [
        { id: 'ec1', source: 'INV_gold', target: 'OUT_sink', data: { edgeBlock: 'resource', value: 1 } },
      ];
      const customPres = generatePrefixPresentation(customNodes, customEdges, {
        mode: 'custom',
        rules: [
          {
            id: 'r_inv',
            target: 'both',
            pattern: 'INV_',
            isRegex: false,
            groupId: 'grp_custom_inv',
            groupTitle: 'Инвентарь игрока',
            priority: 10,
          },
        ],
      });
      expect(customPres.groupingMode).toBe('custom');
      expect(customPres.groups.find((g) => g.id === 'grp_custom_inv')?.nodeIds).toEqual([
        'INV_gold',
        'INV_gems',
      ]);

      // Persistent custom group titles and accentColor survive re-grouping and sync pinned tabs
      const withGroupCustom = {
        ...customPres,
        views: [
          customPres.views[0],
          {
            id: 'tab_grp_custom_inv',
            title: 'Старое имя',
            rootGroupId: 'grp_custom_inv',
            isFullGraph: false,
            isSystem: false,
            pinned: true,
          },
          customPres.views[1],
        ],
        portCustomizations: {
          'grp_custom_inv::port::out::resource::res_out': { customLabel: 'Трата золота' },
        },
        groupCustomizations: {
          grp_custom_inv: { customTitle: 'Казна и ресурсы', accentColor: 'emerald' },
        },
      };

      const regrouped = generatePrefixPresentation(customNodes, customEdges, {
        existingPresentation: withGroupCustom,
      });
      const renamedInv = regrouped.groups.find((g) => g.id === 'grp_custom_inv')!;
      expect(renamedInv.title).toBe('Казна и ресурсы');
      expect(renamedInv.accentColor).toBe('emerald');
      expect(regrouped.views.find((v) => v.id === 'tab_grp_custom_inv')?.title).toBe('Казна и ресурсы');

      // recomputePresentationPorts preserves portCustomizations when manually modifying groups
      const manualGroup = {
        id: 'grp_manual_sink',
        title: 'Сток',
        nodeIds: ['OUT_sink'],
        ports: [],
        isManual: true,
      };
      const recomputed = recomputePresentationPorts(
        { ...regrouped, groups: [...regrouped.groups, manualGroup] },
        customNodes,
        customEdges
      );
      expect(
        recomputed.groups
          .find((g) => g.id === 'grp_custom_inv')!
          .ports.find((p) => p.id === 'grp_custom_inv::port::out::resource::res_out')?.customLabel
      ).toBe('Трата золота');
      expect(recomputed.groups.find((g) => g.id === 'grp_manual_sink')!.ports).toHaveLength(1);
    });
  });

  describe('buildMacroWavePhases & poolSummaries range', () => {
    it('collapses intra-group microsteps, aggregates parallel transfers, preserves inter-group wave order and enforces maxPhases', () => {
      const nodeToGroupId = {
        START: 'grp_session',
        LIMIT: 'grp_session',
        L1_a: 'grp_l1',
        L1_b: 'grp_l1',
        ST_in: 'grp_station',
        Q: 'grp_economy',
      };
      const edgesById = {
        e_start_l1: { source: 'START', target: 'L1_a', isTrigger: false },
        e_l1_internal: { source: 'L1_a', target: 'L1_b', isTrigger: false },
        e_l1_st: { source: 'L1_b', target: 'ST_in', isTrigger: true },
        e_l1_q: { source: 'L1_b', target: 'Q', isTrigger: false },
      };

      const trace: TickTraceMicroStep[] = [
        {
          stepIndex: 0,
          transfers: [{ edgeId: 'e_start_l1', sourceId: 'START', targetId: 'L1_a', amount: 1, isTrigger: false }],
          missedEdges: [],
          activeNodeIds: ['START', 'L1_a'],
        },
        // Two consecutive intra-group steps inside grp_l1 -> should collapse into 1 phase
        {
          stepIndex: 1,
          transfers: [{ edgeId: 'e_l1_internal', sourceId: 'L1_a', targetId: 'L1_b', amount: 2, isTrigger: false }],
          missedEdges: [],
          activeNodeIds: ['L1_a', 'L1_b'],
        },
        {
          stepIndex: 2,
          transfers: [{ edgeId: 'e_l1_internal', sourceId: 'L1_a', targetId: 'L1_b', amount: 1, isTrigger: false }],
          missedEdges: [],
          activeNodeIds: ['L1_a', 'L1_b'],
        },
        // Inter-group missed probabilistic edge + resource transfer
        {
          stepIndex: 3,
          transfers: [
            { edgeId: 'e_l1_q', sourceId: 'L1_b', targetId: 'Q', amount: 0.15, isTrigger: false },
            { edgeId: 'e_l1_q', sourceId: 'L1_b', targetId: 'Q', amount: 0.15, isTrigger: false },
          ],
          missedEdges: ['e_l1_st'],
          activeNodeIds: ['L1_b', 'Q'],
        },
      ];

      const phases = buildMacroWavePhases(trace, { nodeToGroupId, edgesById, maxPhases: 8 });
      expect(phases).toHaveLength(3);
      expect(phases[0].pulses).toHaveLength(1);
      expect(phases[0].pulses[0]).toMatchObject({
        edgeId: 'e_start_l1',
        sourceGroupId: 'grp_session',
        targetGroupId: 'grp_l1',
        amount: 1,
      });
      // Phase 1 collapsed the two intra-group steps of grp_l1
      expect(phases[1].activeGroupIds).toEqual(['grp_l1']);
      expect(phases[1].pulses).toEqual([]);
      // Phase 2 summed parallel transfers on e_l1_q (0.3) and included missed e_l1_st
      expect(phases[2].pulses).toHaveLength(2);
      expect(phases[2].pulses.find((p) => p.edgeId === 'e_l1_q')?.amount).toBeCloseTo(0.3, 4);
      expect(phases[2].pulses.find((p) => p.edgeId === 'e_l1_st')?.missed).toBe(true);

      const capped = buildMacroWavePhases(trace, { nodeToGroupId, edgesById, maxPhases: 2 });
      expect(capped).toHaveLength(2);
    });

    it('includes valid range tuples in poolSummaries of projected subgraph cards', () => {
      const nodes: PresentationNodeLike[] = [
        { id: 'L1_batt', type: 'poolNode', data: { struct: 'Pool', name: 'L1_batt', value: 6, range: [0, 8] }, position: { x: 0, y: 0 } },
        { id: 'L1_work', type: 'poolNode', data: { struct: 'Pool', name: 'L1_work', value: 1 }, position: { x: 0, y: 80 } },
      ];
      const pres = generatePrefixPresentation(nodes, [], { mode: 'universal' });
      expect(pres.groups.length).toBeGreaterThan(0);
      const groupId = pres.groups[0].id;
      const proj = buildCanvasProjection({
        nodes,
        edges: [],
        presentation: pres,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });
      const card = proj.viewNodes.find((n) => n.id === `${SUBGRAPH_NODE_PREFIX}${groupId}`);
      expect(card).toBeDefined();
      const summaries = card!.data.poolSummaries as Array<{ id: string; value: number; range?: [number, number] }>;
      expect(summaries.find((s) => s.id === 'L1_batt')?.range).toEqual([0, 8]);
      expect(summaries.find((s) => s.id === 'L1_work')?.range).toBeUndefined();
    });
  });

  describe('Group state badges (Stage 2)', () => {
    it('maps Drone Stack *_MODE pools (0..4) to BASE, GO, WORK, BACK, STRAND with semantic tones', () => {
      const expected: Array<[number, string, string]> = [
        [0, 'BASE', 'neutral'],
        [1, 'GO', 'info'],
        [2, 'WORK', 'success'],
        [3, 'BACK', 'warning'],
        [4, 'STRAND', 'danger'],
      ];

      for (const [val, label, tone] of expected) {
        const badges = extractGroupStateBadges([
          {
            id: 'L1_MODE',
            type: 'poolNode',
            data: { struct: 'Pool', name: 'L1_MODE', value: val, range: [0, 4] },
          },
        ]);
        expect(badges).toHaveLength(1);
        expect(badges[0]).toMatchObject({
          label,
          tone,
          sourcePoolId: 'L1_MODE',
          value: val,
        });
      }
    });

    it('extracts enumValues, owner state, and active [0, 1] flag badges while prioritizing danger', () => {
      const badges = extractGroupStateBadges(
        [
          {
            id: 'OWNER',
            type: 'poolNode',
            data: { struct: 'Pool', name: 'OWNER', value: 2, range: [0, 3] },
          },
          {
            id: 'L1_START',
            type: 'poolNode',
            data: { struct: 'Pool', name: 'L1_START', value: 1, range: [0, 1] },
          },
          {
            id: 'L1_IDLE',
            type: 'poolNode',
            data: { struct: 'Pool', name: 'L1_IDLE', value: 0, range: [0, 1] },
          },
          {
            id: 'CUSTOM_PHASE',
            type: 'poolNode',
            data: {
              struct: 'Pool',
              name: 'CUSTOM_PHASE',
              value: 1,
              enumValues: ['INIT', 'CHARGING', 'READY'],
            },
          },
          {
            id: 'L1_STRAND_ALARM',
            type: 'poolNode',
            data: { struct: 'Pool', name: 'L1_STRAND_ALARM', value: 1, range: [0, 1] },
          },
        ],
        3
      );

      expect(badges).toHaveLength(3);
      expect(badges[0]).toMatchObject({ label: 'STRAND_ALARM', tone: 'danger' });
      expect(badges[1]).toMatchObject({ label: 'CHARGING', tone: 'success' });
      expect(badges.some((b) => b.sourcePoolId === 'L1_IDLE')).toBe(false);
    });

    it('attaches stateBadges to collapsed subgraphNode cards even when the group has >5 pools', () => {
      const nodes: PresentationNodeLike[] = [
        { id: 'L1_p1', type: 'poolNode', data: { struct: 'Pool', name: 'L1_BATTERY', value: 6, range: [0, 8] }, position: { x: 0, y: 0 } },
        { id: 'L1_p2', type: 'poolNode', data: { struct: 'Pool', name: 'L1_CHARGE', value: 0, range: [0, 200] }, position: { x: 0, y: 50 } },
        { id: 'L1_p3', type: 'poolNode', data: { struct: 'Pool', name: 'L1_DISTANCE', value: 1, range: [0, 2] }, position: { x: 0, y: 100 } },
        { id: 'L1_p4', type: 'poolNode', data: { struct: 'Pool', name: 'L1_S', value: 0, range: [0, 200] }, position: { x: 0, y: 150 } },
        { id: 'L1_p5', type: 'poolNode', data: { struct: 'Pool', name: 'L1_WAIT', value: 0, range: [0, 200] }, position: { x: 0, y: 200 } },
        { id: 'L1_p6', type: 'poolNode', data: { struct: 'Pool', name: 'L1_Y', value: 3, range: [0, 200] }, position: { x: 0, y: 250 } },
        { id: 'L1_MODE', type: 'poolNode', data: { struct: 'Pool', name: 'L1_MODE', value: 2, range: [0, 4] }, position: { x: 0, y: 300 } },
      ];
      const pres = generatePrefixPresentation(nodes, [], { mode: 'universal' });
      expect(pres.groups.length).toBeGreaterThan(0);
      const groupId = pres.groups[0].id;

      const proj = buildCanvasProjection({
        nodes,
        edges: [],
        presentation: pres,
        activeTabId: 'tab_overview',
        breadcrumbGroupIds: [],
        presentationMode: 'implementation',
        expandedGroupIds: {},
        showImplicitDependencies: false,
      });

      const card = proj.viewNodes.find((n) => n.id === `${SUBGRAPH_NODE_PREFIX}${groupId}`);
      expect(card).toBeDefined();
      expect((card!.data.poolSummaries as unknown[]).length).toBe(5);
      expect(card!.data.stateBadges).toEqual([
        expect.objectContaining({
          label: 'WORK',
          tone: 'success',
          sourcePoolId: 'L1_MODE',
          value: 2,
        }),
      ]);
    });
  });

  describe('Telemetry heatmap & sparklines (Stage 3)', () => {
    it('deduplicates edgeIds in computeAggregatedEdgeFlow and scales heatmap logarithmically', () => {
      const flowMap = {
        e1: { activations: 4, totalAmount: 12 },
        e2: { activations: 2, totalAmount: 8 },
        e_trig: { activations: 10, totalAmount: 0 },
      };

      const agg = computeAggregatedEdgeFlow(['e1', 'e1', 'e2', 'missing'], flowMap);
      expect(agg).toEqual({ activations: 6, totalAmount: 20, score: 20 });

      const trigAgg = computeAggregatedEdgeFlow(['e_trig'], flowMap);
      expect(trigAgg).toEqual({ activations: 10, totalAmount: 0, score: 10 });

      expect(computeHeatmapIntensity(0, 20)).toBe(0);
      expect(computeHeatmapIntensity(10, 0)).toBe(0);
      expect(computeHeatmapIntensity(20, 20)).toBeCloseTo(1, 5);
      const mid = computeHeatmapIntensity(5, 20);
      expect(mid).toBeGreaterThanOrEqual(0.15);
      expect(mid).toBeLessThan(1);
    });

    it('builds sparkline SVG paths, detects trends, and respects explicit range bounds', () => {
      expect(buildSparklinePath([5], 52, 14)).toBeNull();
      expect(buildSparklinePath([Number.NaN, 2], 52, 14)).toBeNull();

      const up = buildSparklinePath([2, 4, 8], 52, 14, [0, 8]);
      expect(up).not.toBeNull();
      expect(up!.trend).toBe('up');
      expect(up!.min).toBe(2);
      expect(up!.max).toBe(8);
      expect(up!.linePath.startsWith('M 0,')).toBe(true);
      expect(up!.areaPath.endsWith('L 52,14 L 0,14 Z')).toBe(true);

      const down = buildSparklinePath([10, 6, 3], 52, 14);
      expect(down?.trend).toBe('down');

      const flat = buildSparklinePath([5, 5, 5], 52, 14);
      expect(flat?.trend).toBe('flat');
      expect(flat?.linePath).toBe('M 0,7 L 26,7 L 52,7');
    });
  });
});
