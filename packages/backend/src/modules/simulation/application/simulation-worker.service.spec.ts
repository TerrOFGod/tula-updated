import { SimulationWorkerService } from './simulation-worker.service';
import { createMockReactGraph, createScenarioDSL } from '../../../core/tests/fixtures/graph.fixture';

describe('SimulationWorkerService', () => {
  let service: SimulationWorkerService;

  beforeEach(() => {
    service = new SimulationWorkerService();
    // mock onModuleInit if needed, but it should be called to setup Piscina
    service.onModuleInit();
  });

  afterEach(async () => {
    await service.onModuleDestroy();
  });

  describe('detectDeadlocks', () => {
    it('should detect deadlock cycles or components in a graph', async () => {
      const { nodes, edges } = createMockReactGraph();
      const result = await service.detectDeadlocks(nodes as any, edges as any);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('deadlockedNodeIds');
      expect(result).toHaveProperty('cycles');
    });
  });

  describe('computeModularity', () => {
    it('should calculate communities via Louvain clustering', async () => {
      const { nodes, edges } = createMockReactGraph();
      const result = await service.computeModularity(nodes as any, edges as any);

      expect(result).toBeDefined();
      expect(result.clusters).toBeDefined();
      expect(typeof result.clusters).toBe('object');
    });
  });

  describe('analyzeScenario', () => {
    it('should parse scenario DSL and return reachability report', async () => {
      const { nodes, edges } = createMockReactGraph();
      const scenarioDsl = createScenarioDSL();

      const result = await service.analyzeScenario(nodes as any, edges as any, scenarioDsl);

      expect(result).toBeDefined();
      expect(result.reachableStates).toContain('Start');
      expect(result.reachableStates).toContain('Active');
      expect(result.reachableStates).toContain('End');
      expect(result.unreachableStates).toBeDefined();
      expect(result.traps).toBeDefined();
    });
  });
});
