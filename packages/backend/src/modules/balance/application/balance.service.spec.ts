import { Test, TestingModule } from '@nestjs/testing';
import { BalanceService } from './balance.service';
import { GeneticOptimizer } from './genetic.optimizer';
import { ConfigService } from '@nestjs/config';
import { getQueueToken } from '@nestjs/bullmq';
import { BadRequestException } from '@nestjs/common';

describe('BalanceService', () => {
  let service: BalanceService;
  let mockQueue: any;
  let mockOptimizer: any;
  let mockConfig: any;

  beforeEach(async () => {
    mockQueue = {
      add: jest.fn().mockResolvedValue({ id: 'job-1' }),
      getJob: jest.fn(),
    };

    mockOptimizer = {
      runEvolution: jest.fn().mockResolvedValue({ fitness: 0 }),
    };

    mockConfig = {
      get: jest.fn().mockReturnValue('localhost'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BalanceService,
        { provide: getQueueToken('balance'), useValue: mockQueue },
        { provide: GeneticOptimizer, useValue: mockOptimizer },
        { provide: ConfigService, useValue: mockConfig },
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

    it('should throw BadRequestException if fields missing', async () => {
      await expect(service.balance({} as any)).rejects.toThrow(BadRequestException);
    });
  });

  describe('async balancing jobs', () => {
    it('should start an async job via BullMQ', async () => {
      const jobId = await service.startBalance({
        nodes: [{}],
        edges: [{}],
        parameters: [{ id: '1', type: 'edge', min: 0, max: 1 }],
        targets: [{ nodeId: '1', targetValue: 10, step: 1, weight: 1 }],
      });
      expect(jobId).toBe('job-1');
      expect(mockQueue.add).toHaveBeenCalledWith('optimize', expect.any(Object));
    });
  });
});
