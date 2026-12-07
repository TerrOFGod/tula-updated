import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Node, Edge } from '@xyflow/react';
import * as os from 'os';
import * as path from 'path';
const Piscina = require('piscina');

@Injectable()
export class SimulationWorkerService implements OnModuleInit, OnModuleDestroy {
  private piscina: any;

  onModuleInit() {
    const isTsNode = process.execArgv.some((arg) => arg.includes('ts-node')) || process.env.NODE_ENV === 'test';
    const workerExt = isTsNode ? '.ts' : '.js';
    const workerPath = path.resolve(__dirname, `simulation.worker${workerExt}`);

    this.piscina = new Piscina({
      filename: workerPath,
      minThreads: 1,
      maxThreads: Math.max(1, Math.min(os.cpus().length - 1, 4)),
      idleTimeout: 30000,
      maxQueue: 100,
      execArgv: isTsNode ? ['-r', 'ts-node/register', '-r', 'tsconfig-paths/register'] : undefined,
    });
  }

  async onModuleDestroy() {
    if (this.piscina) {
      await this.piscina.destroy();
    }
  }

  async detectDeadlocks(nodes: Node[], edges: Edge[], _parameters: any[] = []) {
    return this.piscina.run({ nodes, edges }, { name: 'detectDeadlocks' });
  }

  async computeModularity(nodes: Node[], edges: Edge[], _parameters: any[] = []) {
    const slimNodes = nodes.map((n) => ({ id: n.id }));
    const slimEdges = edges.map((e) => ({ source: e.source, target: e.target }));
    return this.piscina.run({ nodes: slimNodes, edges: slimEdges }, { name: 'computeModularity' });
  }

  async analyzeScenario(_nodes: Node[], _edges: Edge[], scenarioScript: string, _parameters: any[] = []) {
    return this.piscina.run({ scenarioScript }, { name: 'analyzeScenario' });
  }

  async generateSimTraceAnalytics(nodes: any[], edges: any[], K: number, N: number, parameters: any[] = []) {
    return this.piscina.run({ nodes, edges, K, N, parameters }, { name: 'generateSimTraceAnalytics' });
  }
}
