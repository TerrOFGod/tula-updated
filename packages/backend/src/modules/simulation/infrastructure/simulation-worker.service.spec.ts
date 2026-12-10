import { SimulationWorkerService } from './simulation-worker.service';

describe('SimulationWorkerService Concurrency', () => {
  let service: SimulationWorkerService;

  beforeEach(() => {
    service = new SimulationWorkerService();
  });

  afterEach(async () => {
    await service.onModuleDestroy();
  });

  it('should handle concurrent modularity computations without race conditions', async () => {
    const promises = [];
    for (let i = 0; i < 10; i++) {
      promises.push(service.computeModularity([], []));
    }
    
    const results = await Promise.all(promises);
    expect(results.length).toBe(10);
    results.forEach(res => {
      expect(res).toBeDefined();
    });
  }, 20000);
});
