import { Test, TestingModule } from '@nestjs/testing';
import { BalanceService } from './balance.service';
import { GeneticOptimizer } from '../domain/services/genetic-optimizer';
import { QueueRepository } from '../infrastructure/queue.repository';
import { AbortRepository } from '../infrastructure/abort.repository';
import { Result } from '../../../core/domain/result';

describe('BalanceService', () => {
  let service: BalanceService;
  let mockQueueRepo: any;
  let mockAbortRepo: any;
  let mockOptimizer: any;

  beforeEach(async () => {
    mockQueueRepo = {
      addJob: jest.fn().mockResolvedValue({ id: 'job-1' }),
      getJob: jest.fn(),
    };

    mockAbortRepo = {
      setAbortKey: jest.fn(),
      isAborted: jest.fn().mockResolvedValue(false),
      clearAbortKey: jest.fn(),
    };

    mockOptimizer = {
      runEvolution: jest.fn().mockResolvedValue({ fitness: 0 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BalanceService,
        { provide: QueueRepository, useValue: mockQueueRepo },
        { provide: AbortRepository, useValue: mockAbortRepo },
        { provide: GeneticOptimizer, useValue: mockOptimizer },
      ],
    }).compile();

    service = module.get<BalanceService>(BalanceService);
  });

  describe('balance (synchronous)', () => {
    it('should balance parameter values via GeneticOptimizer', async () => {
      const result = await service.balance({
        nodes: [{}],
        edges: [{}],
        parameters: [{ id: '1', type: 'edge', min: 0, max: 1 }],
        targets: [{ nodeId: '1', targetValue: 10, step: 1, weight: 1 }],
      });
      expect(result).toBeDefined();
      expect(mockOptimizer.runEvolution).toHaveBeenCalled();
    });

    it('should return error if fields missing', async () => {
      const result = await service.balance({} as any);
      expect(result.isSuccess).toBe(false);
    });
  });

  describe('async balancing jobs', () => {
    it('should start an async job via BullMQ', async () => {
      const result = await service.startBalance({
        nodes: [{}],
        edges: [{}],
        parameters: [{ id: '1', type: 'edge', min: 0, max: 1 }],
        targets: [{ nodeId: '1', targetValue: 10, step: 1, weight: 1 }],
      });
      expect(result.getValue()).toBe('job-1');
      expect(mockQueueRepo.addJob).toHaveBeenCalledWith('optimize', expect.any(Object));
    });
  });
});
