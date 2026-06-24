import { BalanceService } from './balance.service';
import { SimNode, SimEdge } from '../core/simulation/core/types';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('BalanceService', () => {
  let service: BalanceService;

  const mockNodes: SimNode[] = [
    {
      id: 'src1',
      type: 'source',
      data: { name: 'Source', generationRate: 4 },
    },
    {
      id: 'pool1',
      type: 'pool',
      data: { name: 'GoldPool', initialValue: 10, capacity: 100 },
    },
  ];

  const mockEdges: SimEdge[] = [
    {
      id: 'edge1',
      source: 'src1',
      target: 'pool1',
      data: { value: 2 },
    },
  ];

  beforeEach(() => {
    service = new BalanceService();
  });

  describe('balance (synchronous)', () => {
    it('should balance parameter values to minimize error against target config', () => {
      const result = service.balance({
        nodes: mockNodes,
        edges: mockEdges,
        parameters: [
          {
            id: 'edge1',
            type: 'edge',
            min: 0,
            max: 10,
          },
        ],
        targets: [
          {
            nodeId: 'pool1',
            targetValue: 20,
            step: 5,
            weight: 1.0,
          },
        ],
        steps: 5,
        generations: 5,
        popSize: 4,
        offspringSize: 4,
      });

      expect(result).toBeDefined();
      expect(result.bestParams).toHaveProperty('edge1');
      expect(typeof result.bestParams.edge1).toBe('number');
      expect(result.fitness).toBeGreaterThanOrEqual(0);
      expect(result.reports.length).toBeGreaterThan(0);
      expect(result.message).toContain('Optimization finished');
    });

    it('should throw BadRequestException if required fields are missing', () => {
      expect(() => {
        service.balance({
          nodes: [],
          edges: [],
          parameters: [],
          targets: [],
        });
      }).toThrow(BadRequestException);
    });
  });

  describe('async balancing jobs', () => {
    it('should start an async job and complete it', async () => {
      const jobId = service.startBalance({
        nodes: mockNodes,
        edges: mockEdges,
        parameters: [
          {
            id: 'edge1',
            type: 'edge',
            min: 0,
            max: 10,
          },
        ],
        targets: [
          {
            nodeId: 'pool1',
            targetValue: 20,
            step: 5,
            weight: 1.0,
          },
        ],
        steps: 5,
        generations: 5,
        popSize: 4,
        offspringSize: 4,
      });

      expect(jobId).toBeDefined();
      expect(typeof jobId).toBe('string');

      let status = service.getJobStatus(jobId);
      expect(status.id).toBe(jobId);
      expect(['running', 'completed']).toContain(status.status);

      // Wait a moment for the job to complete
      await new Promise<void>((resolve) => setTimeout(resolve, 100));

      status = service.getJobStatus(jobId);
      expect(status.status).toBe('completed');
      expect(status.result).toBeDefined();
      expect(status.result.bestParams).toHaveProperty('edge1');
    });

    it('should allow aborting a running job', async () => {
      // Set target value to unachievable 99999 so that fitness < 1e-5 is never reached early
      const jobId = service.startBalance({
        nodes: mockNodes,
        edges: mockEdges,
        parameters: [
          {
            id: 'edge1',
            type: 'edge',
            min: 0,
            max: 0, // locking parameter to prevent any optimization progress
          },
        ],
        targets: [
          {
            nodeId: 'pool1',
            targetValue: 99999,
            step: 5,
            weight: 1.0,
          },
        ],
        steps: 5,
        generations: 100, // run many generations so it yields and remains running
        popSize: 4,
        offspringSize: 4,
      });

      // Abort immediately on the next tick
      service.abortJob(jobId);

      const status = service.getJobStatus(jobId);
      expect(status.status).toBe('aborted');
    });

    it('should throw NotFoundException for unknown jobId', () => {
      expect(() => {
        service.getJobStatus('invalid-job-id');
      }).toThrow(NotFoundException);

      expect(() => {
        service.abortJob('invalid-job-id');
      }).toThrow(NotFoundException);
    });
  });
});
