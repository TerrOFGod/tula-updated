import { SimulationService } from './simulation.service';
import { createMockSourceToPoolGraph, createMockReactGraph, createScenarioDSL } from '../core/tests/fixtures/graph.fixture';

describe('SimulationService', () => {
  let service: SimulationService;

  beforeEach(() => {
    service = new SimulationService();
  });

  describe('step', () => {
    it('should execute a single simulation step and return results including resolvedEdgeValues', () => {
      const { nodes, edges } = createMockSourceToPoolGraph();
      const result = service.step(nodes, edges);

      expect(result).toBeDefined();
      expect(result.time).toBeGreaterThan(0);
      expect(result.processedTrees).toBeGreaterThanOrEqual(0);
      expect(result.resolvedEdgeValues).toBeDefined();
      expect(result.resolvedEdgeValues).toHaveProperty('edge1');
      expect(result.resolvedEdgeValues['edge1']).toBe(2);
    });
  });

  describe('detectDeadlocks', () => {
    it('should detect deadlock cycles or components in a graph', async () => {
      const { nodes, edges } = createMockReactGraph();
      const result = await service.detectDeadlocks(nodes, edges);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('deadlockedNodeIds');
      expect(result).toHaveProperty('cycles');
    });
  });

  describe('computeModularity', () => {
    it('should calculate communities via Louvain clustering', async () => {
      const { nodes, edges } = createMockReactGraph();
      const result = await service.computeModularity(nodes, edges);

      expect(result).toBeDefined();
      expect(result.clusters).toBeDefined();
      expect(typeof result.clusters).toBe('object');
    });
  });

  describe('analyzeScenario', () => {
    it('should parse scenario DSL and return reachability report', async () => {
      const { nodes, edges } = createMockReactGraph();
      const scenarioDsl = createScenarioDSL();

      const result = await service.analyzeScenario(nodes, edges, scenarioDsl);

      expect(result).toBeDefined();
      expect(result.reachableStates).toContain('Start');
      expect(result.reachableStates).toContain('Active');
      expect(result.reachableStates).toContain('End');
      expect(result.unreachableStates).toBeDefined();
      expect(result.traps).toBeDefined();
    });
  });

  describe('run', () => {
    it('should simulate multiple steps and record pool value trajectories', () => {
      const { nodes, edges } = createMockSourceToPoolGraph();
      const result = service.run(nodes, edges, 10);

      expect(result).toBeDefined();
      expect(result.data.length).toBe(11); // step 0 to step 10 inclusive
      expect(result.data[0]).toHaveProperty('step', 0);
      expect(result.data[0]).toHaveProperty('GoldPool');
    });
  });
});
