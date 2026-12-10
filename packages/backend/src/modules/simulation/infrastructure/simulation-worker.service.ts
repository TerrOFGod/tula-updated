import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Node, Edge } from '@xyflow/react';
import * as os from 'os';
import * as path from 'path';
import * as fs from 'fs';
import {
  aggregateBatchSessions,
  deriveSessionSeed,
  runTicksFast,
  SimEdge,
  SimNode,
} from '@tula/simulation-engine';
import { BatchSessionsResult, TickBoundaryConfig } from '@tula/shared-types';
const Piscina = require('piscina');

@Injectable()
export class SimulationWorkerService implements OnModuleInit, OnModuleDestroy {
  private piscina: any;
  private maxThreads = Math.max(1, Math.min(os.cpus().length - 1, 4));

  private ensurePool() {
    if (!this.piscina) {
      const jsWorkerPath = path.resolve(__dirname, 'simulation.worker.js');
      const cjsBootstrapPath = path.resolve(__dirname, 'simulation.worker.cjs');
      const workerPath = fs.existsSync(jsWorkerPath) ? jsWorkerPath : cjsBootstrapPath;

      this.piscina = new Piscina({
        filename: workerPath,
        minThreads: 1,
        maxThreads: this.maxThreads,
        idleTimeout: 30000,
        maxQueue: 100,
      });
    }
    return this.piscina;
  }

  onModuleInit() {
    this.ensurePool();
  }

  async onModuleDestroy() {
    if (this.piscina) {
      await this.piscina.destroy();
      this.piscina = undefined;
    }
  }

  async detectDeadlocks(nodes: Node[], edges: Edge[], _parameters: any[] = []) {
    return this.ensurePool().run({ nodes, edges }, { name: 'detectDeadlocks' });
  }

  async computeModularity(nodes: Node[], edges: Edge[], _parameters: any[] = []) {
    const slimNodes = nodes.map((n) => ({ id: n.id }));
    const slimEdges = edges.map((e) => ({ source: e.source, target: e.target }));
    return this.ensurePool().run({ nodes: slimNodes, edges: slimEdges }, { name: 'computeModularity' });
  }

  async analyzeScenario(_nodes: Node[], _edges: Edge[], scenarioScript: string, _parameters: any[] = []) {
    return this.ensurePool().run({ scenarioScript }, { name: 'analyzeScenario' });
  }

  async generateSimTraceAnalytics(nodes: any[], edges: any[], K: number, N: number, parameters: any[] = []) {
    return this.ensurePool().run({ nodes, edges, K, N, parameters }, { name: 'generateSimTraceAnalytics' });
  }

  /**
   * Executes multiple independent sessions in parallel across worker threads
   * with deterministic per-session seed derivation while preserving exact
   * sequential semantics within each session.
   */
  async runBatchSessions(options: {
    nodes: SimNode[];
    edges: SimEdge[];
    ticks: number;
    sessions: number;
    baseSeed?: number;
    useSeed?: boolean;
    parameters?: any[];
    boundary?: TickBoundaryConfig;
    includeTimeline?: boolean;
  }): Promise<BatchSessionsResult> {
    const startMs = performance.now();
    const sessionsCount = Math.max(1, Math.min(options.sessions, 1000));
    const ticks = Math.max(1, options.ticks);
    const useSeed = options.useSeed !== false;
    const baseSeed = options.baseSeed ?? 42;

    const items = Array.from({ length: sessionsCount }, (_, runIndex) => ({
      runIndex,
      seed: useSeed ? deriveSessionSeed(baseSeed, runIndex) : 0,
    }));

    let rawRuns: any[] = [];

    if (sessionsCount <= 1 || process.env.TULA_INLINE_WORKERS === '1') {
      for (const item of items) {
        const res = runTicksFast({
          nodes: options.nodes,
          edges: options.edges,
          ticks,
          parameters: options.parameters,
          boundary: options.boundary,
          rng: { useSeed, seed: item.seed },
          recordEvents: false,
          skipResolvedEdgeValues: true,
          skipStatePatches: true,
        });
        const lastRow = res.data[res.data.length - 1] ?? {};
        const finalPools: Record<string, number> = {};
        for (const [k, v] of Object.entries(lastRow)) {
          if (k !== 'step' && typeof v === 'number') finalPools[k] = v;
        }
        rawRuns.push({
          runIndex: item.runIndex,
          seed: item.seed,
          ticksExecuted: res.ticksExecuted,
          microStepsExecuted: res.microStepsExecuted,
          gameEnded: res.gameEnded,
          limitExceeded: res.limitExceeded,
          finalPools,
          rngState: res.rngState,
          ...(options.includeTimeline ? { data: res.data } : {}),
        });
      }
    } else {
      const pool = this.ensurePool();
      const workerCount = Math.min(this.maxThreads, sessionsCount);
      const chunks: Array<typeof items> = Array.from({ length: workerCount }, () => []);
      for (let i = 0; i < items.length; i++) {
        chunks[i % workerCount].push(items[i]);
      }

      const chunkResults = await Promise.all(
        chunks
          .filter((c) => c.length > 0)
          .map((chunk) =>
            pool.run(
              {
                nodes: options.nodes,
                edges: options.edges,
                ticks,
                parameters: options.parameters,
                boundary: options.boundary,
                useSeed,
                items: chunk,
                includeTimeline: options.includeTimeline,
              },
              { name: 'runSessionBatchChunk' },
            ),
          ),
      );
      rawRuns = chunkResults.flat();
    }

    const durationMs = Math.round((performance.now() - startMs) * 100) / 100;
    return aggregateBatchSessions({
      runs: rawRuns,
      ticksPerSession: ticks,
      baseSeed: useSeed ? baseSeed : undefined,
      durationMs,
    });
  }
}
