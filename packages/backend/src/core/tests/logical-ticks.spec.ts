import {
  applyStatePatchesToSimNodes,
  collectPoolSnapshot,
  createSeededRng,
  inferDefaultTickBoundary,
  runTicksFast,
  SimEdge,
  SimNode,
} from '@tula/simulation-engine';
import { RngConfig } from '@tula/shared-types';
import { SimulationService } from '../../modules/simulation/application/simulation.service';

function buildCyclicStochasticDroneGraph(): { nodes: SimNode[]; edges: SimEdge[] } {
  const nodes: SimNode[] = [
    { id: 'START', type: 'pool', data: { struct: 'pool', name: 'START', initialValue: 1, value: 1 } },
    { id: 'ST_P0', type: 'gate', data: { struct: 'gate', name: 'ST_P0', gateType: 'probabilistic' } },
    { id: 'L_WORK', type: 'pool', data: { struct: 'pool', name: 'L_WORK', initialValue: 0, value: 0 } },
    { id: 'L_IDLE', type: 'pool', data: { struct: 'pool', name: 'L_IDLE', initialValue: 0, value: 0 } },
    { id: 'Q', type: 'pool', data: { struct: 'pool', name: 'Q', initialValue: 0, value: 0 } },
    { id: 'L_battery', type: 'pool', data: { struct: 'pool', name: 'L_battery', initialValue: 100, value: 100 } },
    {
      id: 'FINISH',
      type: 'source',
      data: { struct: 'source', name: 'FINISH', distributionType: 'deterministic', generationRate: 1 },
    },
    { id: 'TICK', type: 'pool', data: { struct: 'pool', name: 'TICK', initialValue: 0, value: 0 } },
  ];

  const edges: SimEdge[] = [
    { id: 'e_start_p0', source: 'START', target: 'ST_P0', data: { edgeBlock: 'resource', value: 1 } },
    {
      id: 'e_p0_work',
      source: 'ST_P0',
      target: 'L_WORK',
      data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.65, value: 1 },
    },
    {
      id: 'e_p0_idle',
      source: 'ST_P0',
      target: 'L_IDLE',
      data: { edgeBlock: 'resource', edgeSubtype: 'probabilistic', probability: 0.35, value: 1 },
    },
    { id: 'e_work_q', source: 'L_WORK', target: 'Q', data: { edgeBlock: 'resource', value: 1 } },
    { id: 'e_work_finish', source: 'L_WORK', target: 'FINISH', data: { edgeBlock: 'trigger' } },
    { id: 'e_idle_finish', source: 'L_IDLE', target: 'FINISH', data: { edgeBlock: 'trigger' } },
    { id: 'e_finish_tick', source: 'FINISH', target: 'TICK', data: { edgeBlock: 'resource', value: 1 } },
    { id: 'e_finish_start', source: 'FINISH', target: 'START', data: { edgeBlock: 'resource', value: 1 } },
  ];

  return { nodes, edges };
}

describe('Stage 2 Logical Ticks & Seeded PRNG', () => {
  let service: SimulationService;

  beforeEach(() => {
    service = new SimulationService();
  });

  describe('createSeededRng', () => {
    it('is deterministic for the same seed and preserves stream across getState/restore', () => {
      const r1 = createSeededRng(1337);
      const seq1 = [r1.next(), r1.next(), r1.next()];
      const midState = r1.getState();
      const tail1 = [r1.next(), r1.next(), r1.next()];

      const r2 = createSeededRng(1337);
      expect([r2.next(), r2.next(), r2.next()]).toEqual(seq1);

      const rRestored = createSeededRng(999, midState);
      expect([rRestored.next(), rRestored.next(), rRestored.next()]).toEqual(tail1);

      const rDifferent = createSeededRng(1338);
      expect([rDifferent.next(), rDifferent.next(), rDifferent.next()]).not.toEqual(seq1);
    });
  });

  describe('inferDefaultTickBoundary', () => {
    it('prefers TICK pool_increment over FINISH, and falls back to FINISH node_complete when TICK is absent', () => {
      const { nodes } = buildCyclicStochasticDroneGraph();
      const inferred = inferDefaultTickBoundary(nodes);
      expect(inferred.mode).toBe('pool_increment');
      expect(inferred.tickPoolId).toBe('TICK');
      expect(inferred.markerNodeId).toBe('FINISH');

      const withoutTick = nodes.filter((n) => n.id !== 'TICK');
      const inferredNodeComplete = inferDefaultTickBoundary(withoutTick);
      expect(inferredNodeComplete.mode).toBe('node_complete');
      expect(inferredNodeComplete.markerNodeId).toBe('FINISH');
    });
  });

  describe('Microsteps vs Logical Ticks vs RunTicks parity', () => {
    it('matches states and rewards bit-for-bit on tick boundaries with the same seed', () => {
      const { nodes, edges } = buildCyclicStochasticDroneGraph();
      const targetTicks = 12;
      const initialRng: RngConfig = { useSeed: true, seed: 2026 };

      // Run A: manual micro-step loop recording snapshots whenever TICK increments
      let microNodes = nodes;
      let microPending: any[] = [];
      let microRng: RngConfig = { ...initialRng };
      const microTickSnapshots: Array<{ tick: number; Q: number; rngState?: number[] }> = [];

      let guard = 0;
      let prevTick = collectPoolSnapshot(microNodes).TICK ?? 0;
      while (microTickSnapshots.length < targetTicks && guard < 1000) {
        guard++;
        const stepRes = service.step(microNodes, edges, 'micro', 1, microPending, [], microRng);
        microNodes = applyStatePatchesToSimNodes(microNodes, stepRes.statePatches);
        microPending = stepRes.pendingTasks ?? [];
        microRng = { ...microRng, state: stepRes.rngState };

        const snap = collectPoolSnapshot(microNodes);
        if ((snap.TICK ?? 0) > prevTick) {
          prevTick = snap.TICK;
          microTickSnapshots.push({
            tick: snap.TICK,
            Q: snap.Q,
            rngState: stepRes.rngState,
          });
        }
      }

      expect(microTickSnapshots).toHaveLength(targetTicks);

      // Run B: stepUntilBoundary called targetTicks times
      let tickNodes = nodes;
      let tickPending: any[] = [];
      let tickRng: RngConfig = { ...initialRng };
      const logicalTickSnapshots: Array<{ tick: number; Q: number; rngState?: number[] }> = [];

      for (let i = 0; i < targetTicks; i++) {
        const tickRes = service.stepUntilBoundary({
          nodes: tickNodes,
          edges,
          pendingTasks: tickPending,
          rng: tickRng,
        });
        expect(tickRes.boundaryReached).toBe(true);
        expect(tickRes.limitExceeded).toBe(false);
        tickNodes = applyStatePatchesToSimNodes(tickNodes, tickRes.statePatches);
        tickPending = tickRes.pendingTasks;
        tickRng = { ...tickRng, state: tickRes.rngState };

        logicalTickSnapshots.push({
          tick: tickRes.poolSnapshot.TICK,
          Q: tickRes.poolSnapshot.Q,
          rngState: tickRes.rngState,
        });
      }

      // Run C: single runTicks call
      const sessionRes = service.runTicks({
        nodes,
        edges,
        ticks: targetTicks,
        rng: initialRng,
      });

      expect(sessionRes.ticksExecuted).toBe(targetTicks);
      expect(logicalTickSnapshots).toEqual(microTickSnapshots);

      for (let i = 0; i < targetTicks; i++) {
        expect(sessionRes.data[i + 1].TICK).toBe(i + 1);
        expect(sessionRes.data[i + 1].TICK).toBe(microTickSnapshots[i].tick);
        expect(sessionRes.data[i + 1].Q).toBe(microTickSnapshots[i].Q);
      }
      expect(sessionRes.rngState).toEqual(microTickSnapshots[targetTicks - 1].rngState);
    });

    it('advances converter FINISH + TICK + START as 1 full tick per click (both pool_increment and node_complete)', () => {
      const nodes: SimNode[] = [
        { id: 'START', type: 'pool', data: { struct: 'pool', name: 'START', initialValue: 1, value: 1 } },
        { id: 'LIMIT', type: 'trigger', data: { struct: 'trigger', name: 'LIMIT' } },
        { id: 'WORK', type: 'pool', data: { struct: 'pool', name: 'WORK', initialValue: 0, value: 0 } },
        { id: 'FINISH', type: 'converter', data: { struct: 'converter', name: 'FINISH' } },
        { id: 'TICK', type: 'pool', data: { struct: 'pool', name: 'TICK', initialValue: 0, value: 0 } },
      ];
      const edges: SimEdge[] = [
        { id: 'e1', source: 'START', target: 'LIMIT', data: { edgeBlock: 'resource', value: 1 } },
        { id: 'e2', source: 'LIMIT', target: 'WORK', data: { edgeBlock: 'resource', value: 1 } },
        { id: 'e3', source: 'WORK', target: 'FINISH', data: { edgeBlock: 'trigger' } },
        { id: 'e4', source: 'FINISH', target: 'TICK', data: { edgeBlock: 'resource', value: 1 } },
        { id: 'e5', source: 'FINISH', target: 'START', data: { edgeBlock: 'resource', value: 1 } },
      ];

      // 1) Default (pool_increment on TICK): 1 call = 1 full TICK
      let curNodes = nodes;
      let curPending: any[] = [];
      for (let t = 1; t <= 3; t++) {
        const res = service.stepUntilBoundary({ nodes: curNodes, edges, pendingTasks: curPending });
        expect(res.boundaryReached).toBe(true);
        expect(res.boundaryReason).toBe('pool_increment');
        expect(res.poolSnapshot.TICK).toBe(t);
        expect(res.poolSnapshot.START).toBe(1);
        curNodes = applyStatePatchesToSimNodes(curNodes, res.statePatches);
        curPending = res.pendingTasks;
      }

      // 2) Explicit node_complete on FINISH: must also complete FINISH->TICK & FINISH->START in 1 call
      curNodes = nodes;
      curPending = [];
      for (let t = 1; t <= 3; t++) {
        const res = service.stepUntilBoundary({
          nodes: curNodes,
          edges,
          pendingTasks: curPending,
          boundary: { mode: 'node_complete', markerNodeId: 'FINISH', maxMicroStepsPerTick: 100 },
        });
        expect(res.boundaryReached).toBe(true);
        expect(res.boundaryReason).toBe('node_complete');
        expect(res.poolSnapshot.TICK).toBe(t);
        expect(res.poolSnapshot.START).toBe(1);
        expect(res.pendingTasks.some((p) => p.sourceId === 'FINISH')).toBe(false);
        curNodes = applyStatePatchesToSimNodes(curNodes, res.statePatches);
        curPending = res.pendingTasks;
      }

      // 3) Custom pool name via tickPoolId
      const customNodes = nodes.map((n) =>
        n.id === 'TICK' ? { ...n, id: 'p_round', data: { ...n.data, name: 'CUSTOM_ROUND' } } : n
      );
      const customEdges = edges.map((e) => (e.target === 'TICK' ? { ...e, target: 'p_round' } : e));
      const customRes = service.stepUntilBoundary({
        nodes: customNodes,
        edges: customEdges,
        boundary: { mode: 'pool_increment', tickPoolId: 'CUSTOM_ROUND', maxMicroStepsPerTick: 100 },
      });
      expect(customRes.boundaryReached).toBe(true);
      expect(customRes.poolSnapshot.CUSTOM_ROUND).toBe(1);
    });
  });

  describe('Component step, Variant A (useSeed=false), and maxMicroStepsPerTick safeguard', () => {
    it('stops on component_exit when execution leaves the selected component', () => {
      const nodes: SimNode[] = [
        { id: 'c_start', type: 'pool', data: { struct: 'pool', initialValue: 1, value: 1 } },
        { id: 'c_gate', type: 'gate', data: { struct: 'gate' } },
        { id: 'outside', type: 'pool', data: { struct: 'pool', initialValue: 0, value: 0 } },
      ];
      const edges: SimEdge[] = [
        { id: 'e1', source: 'c_start', target: 'c_gate', data: { value: 1 } },
        { id: 'e2', source: 'c_gate', target: 'outside', data: { value: 1 } },
      ];

      const res = service.stepUntilBoundary({
        nodes,
        edges,
        componentNodeIds: ['c_start', 'c_gate'],
        boundary: { mode: 'component_exit', maxMicroStepsPerTick: 100 },
      });

      expect(res.boundaryReached).toBe(true);
      expect(res.boundaryReason).toBe('component_exit');
      expect(res.poolSnapshot.outside).toBe(1);
    });

    it('returns rngState=undefined when useSeed is false (Variant A)', () => {
      const { nodes, edges } = buildCyclicStochasticDroneGraph();
      const res = service.step(nodes, edges, 'micro', 1, [], [], {
        useSeed: false,
        seed: 42,
      });
      expect(res.rngState).toBeUndefined();
    });

    it('triggers limitExceeded safeguard if tick boundary never fires', () => {
      const { nodes, edges } = buildCyclicStochasticDroneGraph();
      const res = service.stepUntilBoundary({
        nodes,
        edges,
        boundary: {
          mode: 'node_complete',
          markerNodeId: 'NON_EXISTENT_NODE',
          maxMicroStepsPerTick: 7,
        },
      });

      expect(res.boundaryReached).toBe(false);
      expect(res.limitExceeded).toBe(true);
      expect(res.boundaryReason).toBe('limit_exceeded');
      expect(res.microStepsExecuted).toBe(7);
    });
  });

  describe('Stage 1 Macro-Wave Trace emission', () => {
    it('emits macroTrace with transfers, activeNodeIds, and probabilistic missedEdges', () => {
      const { nodes, edges } = buildCyclicStochasticDroneGraph();
      const res = service.stepUntilBoundary({
        nodes,
        edges,
        rng: { useSeed: true, seed: 2026 },
      });

      expect(res.boundaryReached).toBe(true);
      expect(Array.isArray(res.macroTrace)).toBe(true);
      expect(res.macroTrace!.length).toBeGreaterThan(0);

      const allTransfers = res.macroTrace!.flatMap((s) => s.transfers);
      expect(allTransfers.some((t) => t.edgeId === 'e_start_p0')).toBe(true);
      expect(allTransfers.some((t) => t.edgeId === 'e_finish_tick')).toBe(true);
      expect(res.macroTrace!.every((s) => s.activeNodeIds.length > 0)).toBe(true);

      // Verify probabilistic missedEdges are recorded across ticks when a probabilistic gate fails
      let sawMissed = false;
      let curNodes = nodes;
      let curPending: any[] = [];
      let curRng: RngConfig = { useSeed: true, seed: 7 };
      for (let t = 0; t < 10; t++) {
        const tickRes = service.stepUntilBoundary({
          nodes: curNodes,
          edges,
          pendingTasks: curPending,
          rng: curRng,
        });
        if (tickRes.macroTrace?.some((s) => s.missedEdges.length > 0)) {
          sawMissed = true;
          break;
        }
        curNodes = applyStatePatchesToSimNodes(curNodes, tickRes.statePatches);
        curPending = tickRes.pendingTasks;
        curRng = { ...curRng, state: tickRes.rngState };
      }
      expect(sawMissed).toBe(true);
    });
  });

  describe('Stage 3 edgeFlowStats opt-in telemetry', () => {
    it('populates edgeFlowStats when recordFlowStats is true and omits it by default', () => {
      const { nodes, edges } = buildCyclicStochasticDroneGraph();

      const defaultRes = runTicksFast({
        nodes,
        edges,
        ticks: 5,
        rng: { useSeed: true, seed: 2026 },
      });
      expect(defaultRes.edgeFlowStats).toBeUndefined();

      const flowRes = runTicksFast({
        nodes,
        edges,
        ticks: 5,
        rng: { useSeed: true, seed: 2026 },
        recordFlowStats: true,
      });
      expect(flowRes.edgeFlowStats).toBeDefined();
      expect(flowRes.edgeFlowStats!.e_start_p0).toBeDefined();
      expect(flowRes.edgeFlowStats!.e_start_p0.activations).toBeGreaterThanOrEqual(5);
      expect(flowRes.edgeFlowStats!.e_start_p0.totalAmount).toBeGreaterThanOrEqual(5);
      expect(flowRes.edgeFlowStats!.e_finish_tick?.activations).toBeGreaterThanOrEqual(5);
    });
  });
});
