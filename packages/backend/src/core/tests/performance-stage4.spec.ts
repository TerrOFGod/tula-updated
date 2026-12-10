import { DEFAULT_DRONE_TEMPLATE, instantiateSubgraphTemplate } from '@tula/shared-utils';
import {
  applyStatePatchesToSimNodes,
  collectPoolSnapshot,
  deriveSessionSeed,
  runTicksFast,
  SimEdge,
  SimNode,
} from '@tula/simulation-engine';
import { RngConfig } from '@tula/shared-types';
import { SimulationService } from '../../modules/simulation/application/simulation.service';
import { SimulationWorkerService } from '../../modules/simulation/infrastructure/simulation-worker.service';

function buildLargeDroneStackGraph(droneCount = 8): { nodes: SimNode[]; edges: SimEdge[] } {
  const nodes: SimNode[] = [
    { id: 'START', type: 'pool', data: { struct: 'pool', name: 'START', initialValue: 1, value: 1 } },
    { id: 'ST_P0', type: 'pool', data: { struct: 'pool', name: 'ST_P0', initialValue: 0, value: 0 } },
    { id: 'ST_DRAIN', type: 'consumer', data: { struct: 'consumer', name: 'ST_DRAIN' } },
    { id: 'Q', type: 'pool', data: { struct: 'pool', name: 'Q', initialValue: 0, value: 0 } },
    { id: 'S', type: 'pool', data: { struct: 'pool', name: 'S', initialValue: 0, value: 0 } },
    {
      id: 'FINISH',
      type: 'source',
      data: { struct: 'source', name: 'FINISH', distributionType: 'deterministic', generationRate: 1 },
    },
    { id: 'TICK', type: 'pool', data: { struct: 'pool', name: 'TICK', initialValue: 0, value: 0 } },
  ];

  const edges: SimEdge[] = [
    { id: 'e_start_p0', source: 'START', target: 'ST_P0', data: { edgeBlock: 'resource', value: 1 } },
    { id: 'e_p0_drain', source: 'ST_P0', target: 'ST_DRAIN', data: { edgeBlock: 'resource', value: 1 } },
    { id: 'e_p0_finish', source: 'ST_P0', target: 'FINISH', data: { edgeBlock: 'trigger' } },
    { id: 'e_finish_tick', source: 'FINISH', target: 'TICK', data: { edgeBlock: 'resource', value: 1 } },
    { id: 'e_finish_start', source: 'FINISH', target: 'START', data: { edgeBlock: 'resource', value: 1 } },
  ];

  for (let i = 1; i <= droneCount; i++) {
    const prefix = `D${i}`;
    const inst = instantiateSubgraphTemplate({
      template: DEFAULT_DRONE_TEMPLATE,
      instancePrefix: prefix,
      paramValues: {
        initialBattery: 12,
        batteryCapacity: 12,
        moveSuccessProb: 0.7 + (i % 3) * 0.08,
        productivity: 1 + (i % 3),
        workIntensity: 1 + (i % 2),
      },
      externalBindings: {
        port_start: 'ST_P0',
        port_production: 'Q',
        port_strand: 'S',
      },
      existingNodes: nodes as any,
    });

    for (const n of inst.nodes) {
      nodes.push({
        id: n.id,
        type: String(n.data?.struct || n.type || '').replace(/Node$/, '').toLowerCase(),
        data: { ...(n.data ?? {}) },
      });
    }
    for (const e of inst.edges) {
      edges.push({
        id: e.id,
        source: e.source,
        target: e.target,
        data: { ...(e.data ?? {}) },
      });
    }
  }

  return { nodes, edges };
}

function runLegacyMicroLoop(
  service: SimulationService,
  nodes: SimNode[],
  edges: SimEdge[],
  ticks: number,
  seed: number
) {
  let currentNodes = nodes;
  let pending: any[] = [];
  let rng: RngConfig = { useSeed: true, seed };
  const timeline: Array<Record<string, number>> = [
    { step: 0, ...collectPoolSnapshot(currentNodes) },
  ];

  let ticksDone = 0;
  let guard = 0;
  while (ticksDone < ticks && guard < ticks * 100) {
    guard++;
    const stepRes = service.step(currentNodes, edges, 'micro', 1, pending, [], rng);
    currentNodes = applyStatePatchesToSimNodes(currentNodes, stepRes.statePatches);
    pending = stepRes.pendingTasks ?? [];
    rng = { ...rng, state: stepRes.rngState };

    const touchedFinish = stepRes.trees.some(
      (t) =>
        t.sourceId === 'FINISH' ||
        t.targetId === 'FINISH' ||
        t.children?.some((c) => c.sourceId === 'FINISH' || c.targetId === 'FINISH')
    );
    if (touchedFinish) {
      ticksDone++;
      timeline.push({ step: ticksDone, ...collectPoolSnapshot(currentNodes) });
    }
  }

  return { timeline, rngState: rng.state };
}

describe('Stage 4 Performance, Fast-Path Parity & Parallel Batch Sessions', () => {
  const service = new SimulationService();
  const workerService = new SimulationWorkerService();

  afterAll(async () => {
    await workerService.onModuleDestroy();
  });

  it('derives unique deterministic 32-bit positive seeds per runIndex', () => {
    const seedsA = Array.from({ length: 16 }, (_, i) => deriveSessionSeed(42, i));
    const seedsB = Array.from({ length: 16 }, (_, i) => deriveSessionSeed(42, i));
    expect(seedsA).toEqual(seedsB);
    expect(new Set(seedsA).size).toBe(16);
    expect(seedsA.every((s) => Number.isInteger(s) && s >= 1)).toBe(true);
  });

  it('matches legacy step()-per-microstep loop bit-for-bit on a 118-node graph for 50 ticks', () => {
    const { nodes, edges } = buildLargeDroneStackGraph(8);
    expect(nodes.length).toBeGreaterThanOrEqual(100);

    const legacy = runLegacyMicroLoop(service, nodes, edges, 50, 2026);
    const fast = service.runTicks({
      nodes,
      edges,
      ticks: 50,
      rng: { useSeed: true, seed: 2026 },
    });

    expect(fast.ticksExecuted).toBe(50);
    expect(fast.data).toEqual(legacy.timeline);
    expect(fast.rngState).toEqual(legacy.rngState);
  });

  it('measures real runtime speedup of runTicksFast vs legacy per-microstep loop', () => {
    const { nodes, edges } = buildLargeDroneStackGraph(8);

    const t0Legacy = performance.now();
    const legacy = runLegacyMicroLoop(service, nodes, edges, 100, 99);
    const legacyMs = performance.now() - t0Legacy;

    const t0Fast100 = performance.now();
    const fast100 = runTicksFast({
      nodes,
      edges,
      ticks: 100,
      rng: { useSeed: true, seed: 99 },
      recordEvents: false,
      skipResolvedEdgeValues: true,
      skipStatePatches: true,
    });
    const fast100Ms = performance.now() - t0Fast100;

    const t0Fast1000 = performance.now();
    const fast1000 = runTicksFast({
      nodes,
      edges,
      ticks: 1000,
      rng: { useSeed: true, seed: 99 },
      recordEvents: false,
      skipResolvedEdgeValues: true,
      skipStatePatches: true,
    });
    const fast1000Ms = performance.now() - t0Fast1000;

    expect(fast100.data).toEqual(legacy.timeline);
    expect(fast1000.ticksExecuted).toBe(1000);

    const speedup = legacyMs / Math.max(0.01, fast100Ms);
    const ticksPerSec1000 = 1000 / Math.max(0.0001, fast1000Ms / 1000);
    console.info(
      `[Stage 4 Benchmark] nodes=${nodes.length}, edges=${edges.length} | 100 ticks legacy=${legacyMs.toFixed(2)}ms vs fast=${fast100Ms.toFixed(2)}ms (${speedup.toFixed(2)}x) | 1000 ticks fast=${fast1000Ms.toFixed(2)}ms (${ticksPerSec1000.toFixed(1)} ticks/s)`
    );
  }, 60000);

  it('runs parallel batch sessions across Piscina workers deterministically', async () => {
    const { nodes, edges } = buildLargeDroneStackGraph(4);

    const batchA = await workerService.runBatchSessions({
      nodes,
      edges,
      ticks: 25,
      sessions: 8,
      baseSeed: 2026,
      useSeed: true,
      includeTimeline: true,
    });

    const batchB = await workerService.runBatchSessions({
      nodes,
      edges,
      ticks: 25,
      sessions: 8,
      baseSeed: 2026,
      useSeed: true,
      includeTimeline: true,
    });

    expect(batchA.sessionsCompleted).toBe(8);
    expect(batchA.totalTicks).toBe(200);
    expect(batchA.runs).toEqual(batchB.runs);
    expect(batchA.finalPoolStats).toEqual(batchB.finalPoolStats);
    expect(batchA.meanTimeline).toEqual(batchB.meanTimeline);
  }, 60000);
});
