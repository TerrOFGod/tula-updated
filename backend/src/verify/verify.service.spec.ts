import { VerifyService } from './verify.service';
import { Node, Edge } from '@xyflow/react';
import * as child_process from 'child_process';
import * as fs from 'fs';
import { HttpException } from '@nestjs/common';

jest.mock('child_process');
jest.mock('fs');

describe('VerifyService', () => {
  let service: VerifyService;
  const mockExec = child_process.exec as unknown as jest.Mock;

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
    service = new VerifyService();
    // Default mock implementation for fs
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.writeFileSync as jest.Mock).mockImplementation(() => {});
    (fs.unlinkSync as jest.Mock).mockImplementation(() => {});
    (fs.mkdirSync as jest.Mock).mockImplementation(() => {});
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
      // Mock exec callback to simulate NuSMV success output
      mockExec.mockImplementation((cmd, options, callback) => {
        const cb = typeof options === 'function' ? options : callback;
        cb(null, '-- Specification is true', '');
      });

      // NuSMV CTL formula triggers NuSMV tool (starts with 'A[]')
      const result = await service.verify(mockNodes, mockEdges, 'A[] (GoldPool >= 0)');

      expect(result.tool).toBe('NuSMV (CTL)');
      expect(result.cliExecuted).toBe(true);
      expect(result.satisfied).toBe(true);
      expect(result.message).toContain('Property verified successfully');
      expect(fs.writeFileSync).toHaveBeenCalled();
      expect(fs.unlinkSync).toHaveBeenCalled();
    });

    it('should execute NuSMV CLI, parse violation output when property is false', async () => {
      mockExec.mockImplementation((cmd, options, callback) => {
        const cb = typeof options === 'function' ? options : callback;
        cb(null, '-- Specification is false\nGoldPool = 20', '');
      });

      // NuSMV CTL formula triggers NuSMV tool (starts with 'A[]')
      const result = await service.verify(mockNodes, mockEdges, 'A[] (GoldPool >= 0)');

      expect(result.tool).toBe('NuSMV (CTL)');
      expect(result.satisfied).toBe(false);
      expect(result.message).toContain('Property violated');
      expect(result.counterexampleNodes).toContain('pool1');
    });

    it('should throw HttpException if NuSMV CLI fails', async () => {
      const execError = new Error('NuSMV execution error');
      (execError as any).stdout = 'some partial output';
      (execError as any).stderr = 'error details';

      mockExec.mockImplementation((cmd, options, callback) => {
        const cb = typeof options === 'function' ? options : callback;
        cb(execError, '', '');
      });

      await expect(
        service.verify(mockNodes, mockEdges, 'A[] (GoldPool >= 0)')
      ).rejects.toThrow(HttpException);
    });

    it('should execute SPIN/gcc/pan pipeline and parse success output when errors is 0', async () => {
      mockExec.mockImplementation((cmd, options, callback) => {
        const cb = typeof options === 'function' ? options : callback;
        if (cmd.includes('spin')) {
          cb(null, 'spin success', '');
        } else if (cmd.includes('gcc')) {
          cb(null, 'gcc compiled', '');
        } else if (cmd.includes('pan')) {
          cb(null, 'pan outputs errors: 0', '');
        }
      });

      // SPIN LTL formula triggers SPIN tool (starts with 'G(GoldPool >= 0)')
      const result = await service.verify(mockNodes, mockEdges, 'G(GoldPool >= 0)');

      expect(result.tool).toBe('SPIN (LTL)');
      expect(result.cliExecuted).toBe(true);
      expect(result.satisfied).toBe(true);
      expect(result.message).toContain('Property verified successfully with SPIN');
    });

    it('should execute SPIN pipeline and report violation when errors > 0', async () => {
      mockExec.mockImplementation((cmd, options, callback) => {
        const cb = typeof options === 'function' ? options : callback;
        if (cmd.includes('spin')) {
          cb(null, 'spin success', '');
        } else if (cmd.includes('gcc')) {
          cb(null, 'gcc compiled', '');
        } else if (cmd.includes('pan')) {
          cb(null, 'pan outputs errors: 1', '');
        }
      });

      const result = await service.verify(mockNodes, mockEdges, 'G(GoldPool >= 0)');

      expect(result.satisfied).toBe(false);
      expect(result.message).toContain('Property violated (Violation) according to SPIN');
    });

    it('should throw HttpException if SPIN command in pipeline fails', async () => {
      mockExec.mockImplementation((cmd, options, callback) => {
        const cb = typeof options === 'function' ? options : callback;
        if (cmd.includes('spin')) {
          const err = new Error('spin failed');
          cb(err, '', 'spin command not found');
        }
      });

      await expect(
        service.verify(mockNodes, mockEdges, 'G(GoldPool >= 0)')
      ).rejects.toThrow(HttpException);
    });
  });
});
