import { Injectable } from '@nestjs/common';
import { TemporaryFileService } from '../../../infrastructure/filesystem/temporary-file.service';
import { CommandExecutor } from '../../../infrastructure/process/command-executor';
import * as path from 'path';
import * as os from 'os';
import { VerifyExecutionResult } from './nusmv.executor';
import { ExecutionFailedError } from '../../../core/domain/errors';
import { Result } from '../../../core/domain/result';

@Injectable()
export class SpinExecutor {
  constructor(
    private readonly tempFileService: TemporaryFileService,
    private readonly commandExecutor: CommandExecutor
  ) {}

  async execute(code: string): Promise<Result<VerifyExecutionResult>> {
    const tempDir = this.tempFileService.createTempDir('tula-verify');
    const pmlFilePath = this.tempFileService.writeFile(tempDir, `model_${Date.now()}.pml`, code);

    try {
      await this.commandExecutor.execute(`spin -a "${pmlFilePath}"`, tempDir);
      const gccCmd = os.platform() === 'win32' ? 'gcc -o pan.exe pan.c' : 'gcc -o pan pan.c';
      await this.commandExecutor.execute(gccCmd, tempDir);
      const panCmd = os.platform() === 'win32' ? 'pan.exe -a' : './pan -a';
      const panOutput = await this.commandExecutor.execute(panCmd, tempDir);

      let satisfied = false;
      let message = '';
      if (panOutput.includes('errors: 0')) {
        satisfied = true;
        message = 'Property verified successfully with SPIN (LTL).';
      } else {
        satisfied = false;
        message = 'Property violated (Violation) according to SPIN. Counterexample detected.';
      }
      return Result.ok({ satisfied, message, output: panOutput });
    } catch (err: unknown) {
      return Result.fail(new ExecutionFailedError((err as Error).message || 'SPIN Execution Failed'));
    } finally {
      this.tempFileService.safeDelete(pmlFilePath);
      this.tempFileService.safeDelete(path.join(tempDir, 'pan.c'));
      this.tempFileService.safeDelete(path.join(tempDir, 'pan.h'));
      this.tempFileService.safeDelete(path.join(tempDir, 'pan.exe'));
      this.tempFileService.safeDelete(path.join(tempDir, 'pan'));
    }
  }
}
