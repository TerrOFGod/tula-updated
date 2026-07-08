import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Node, Edge } from '@xyflow/react';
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
      execArgv: isTsNode ? ['-r', 'ts-node/register', '-r', 'tsconfig-paths/register'] : undefined,
    });
  }

  async onModuleDestroy() {
    if (this.piscina) {
      await this.piscina.destroy();
    }
  }

  async detectDeadlocks(nodes: Node[], edges: Edge[]) {
    return this.piscina.run({ nodes, edges }, { name: 'detectDeadlocks' });
  }

  async computeModularity(nodes: Node[], edges: Edge[]) {
    return this.piscina.run({ nodes, edges }, { name: 'computeModularity' });
  }

  async analyzeScenario(nodes: Node[], edges: Edge[], scenarioScript: string) {
    return this.piscina.run({ nodes, edges, scenarioScript }, { name: 'analyzeScenario' });
  }

  async generateSimTraceAnalytics(nodes: any[], edges: any[], K: number, N: number) {
    return this.piscina.run({ nodes, edges, K, N }, { name: 'generateSimTraceAnalytics' });
  }
}
