import { VerifyService } from './verify.service';
import { Node, Edge } from '@xyflow/react';
import { CliRunnerService } from '../infrastructure/cli-runner.service';
import { HttpException } from '@nestjs/common';

describe('VerifyService', () => {
  let service: VerifyService;
  let mockCliRunner: jest.Mocked<CliRunnerService>;

  const mockNodes: Node[] = [
    {
      id: 'pool1',
      type: 'poolNode',
      position: { x: 0, y: 0 },
      data: { name: 'GoldPool', initialValue: 50, value: 50 },
    },
  ];

  const mockEdges: Edge[] = [];

  beforeEach(() => {
    jest.clearAllMocks();
    mockCliRunner = {
      runNuSMV: jest.fn(),
      runSpin: jest.fn(),
    } as any;
    service = new VerifyService(mockCliRunner);
  });

  describe('verify', () => {
    it('should fall back to dispatchVerification logic (satisfied or not) when no tool execution matches', async () => {
      // PRISM (PCTL) formulas starting with 'P' do not run any local CLI tool in verify.service.ts
      const result = await service.verify(mockNodes, mockEdges, 'P>=0.9 (GoldPool >= 0)');
      expect(result).toBeDefined();
      expect(result.tool).toBe('PRISM (PCTL)');
      expect(result.cliExecuted).toBe(false);
    });

    it('should execute NuSMV CLI, parse success output when property is true', async () => {
      mockCliRunner.runNuSMV.mockResolvedValue({
        satisfied: true,
        message: 'Property verified successfully with NuSMV (CTL).',
        output: '-- Specification is true'
      });

      const result = await service.verify(mockNodes, mockEdges, 'A[] (GoldPool >= 0)');

      expect(result.tool).toBe('NuSMV (CTL)');
      expect(result.cliExecuted).toBe(true);
      expect(result.satisfied).toBe(true);
      expect(result.message).toContain('Property verified successfully');
    });

    it('should execute NuSMV CLI, parse violation output when property is false', async () => {
      mockCliRunner.runNuSMV.mockResolvedValue({
        satisfied: false,
        message: 'Property violated (Violation) according to NuSMV.',
        output: '-- Specification is false\nGoldPool = 20'
      });

      const result = await service.verify(mockNodes, mockEdges, 'A[] (GoldPool >= 0)');

      expect(result.tool).toBe('NuSMV (CTL)');
      expect(result.satisfied).toBe(false);
      expect(result.message).toContain('Property violated');
      expect(result.counterexampleNodes).toContain('pool1');
    });

    it('should throw HttpException if NuSMV CLI fails', async () => {
      mockCliRunner.runNuSMV.mockRejectedValue(new HttpException('Error', 500));

      await expect(
        service.verify(mockNodes, mockEdges, 'A[] (GoldPool >= 0)')
      ).rejects.toThrow(HttpException);
    });

    it('should execute SPIN pipeline and parse success output when errors is 0', async () => {
      mockCliRunner.runSpin.mockResolvedValue({
        satisfied: true,
        message: 'Property verified successfully with SPIN (LTL).',
        output: 'errors: 0'
      });

      const result = await service.verify(mockNodes, mockEdges, 'G(GoldPool >= 0)');

      expect(result.tool).toBe('SPIN (LTL)');
      expect(result.cliExecuted).toBe(true);
      expect(result.satisfied).toBe(true);
      expect(result.message).toContain('Property verified successfully with SPIN');
    });

    it('should execute SPIN pipeline and report violation when errors > 0', async () => {
      mockCliRunner.runSpin.mockResolvedValue({
        satisfied: false,
        message: 'Property violated (Violation) according to SPIN. Counterexample detected.',
        output: 'errors: 1'
      });

      const result = await service.verify(mockNodes, mockEdges, 'G(GoldPool >= 0)');

      expect(result.satisfied).toBe(false);
      expect(result.message).toContain('Property violated (Violation) according to SPIN');
    });

    it('should throw HttpException if SPIN command in pipeline fails', async () => {
      mockCliRunner.runSpin.mockRejectedValue(new HttpException('Error', 500));

      await expect(
        service.verify(mockNodes, mockEdges, 'G(GoldPool >= 0)')
      ).rejects.toThrow(HttpException);
    });
  });
});
