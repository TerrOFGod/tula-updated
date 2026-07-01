import { SimulationService } from './simulation.service';
import { createMockSourceToPoolGraph, createMockReactGraph, createScenarioDSL } from '../../../core/tests/fixtures/graph.fixture';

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
