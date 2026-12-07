import { Injectable } from '@nestjs/common';
import { TreeBasedEngine, SimNode, SimEdge } from '@tula/simulation-engine';
import { ISimulationEngineFactory, ISimulationEngine } from '../domain/simulation-engine.interface';

@Injectable()
export class TreeEngineFactory implements ISimulationEngineFactory {
  create(nodes: SimNode[], edges: SimEdge[]): ISimulationEngine {
    return new TreeBasedEngine(nodes, edges, { recordEvents: false });
  }
}
