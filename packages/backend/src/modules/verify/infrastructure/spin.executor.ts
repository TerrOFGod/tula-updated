import { Injectable } from '@nestjs/common';
import { TemporaryFileService } from '../../../infrastructure/filesystem/temporary-file.service';
import { CommandExecutor } from '../../../infrastructure/process/command-executor';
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
    const runDir = await this.tempFileService.createUniqueTempDir('tula-spin-');
    const pmlFilePath = await this.tempFileService.writeFile(runDir, 'model.pml', code);

    try {
      await this.commandExecutor.execute(`spin -a "${pmlFilePath}"`, runDir);
      const isWin = os.platform() === 'win32';
      const gccCmd = isWin ? 'gcc -o pan.exe pan.c' : 'gcc -o pan pan.c';
      await this.commandExecutor.execute(gccCmd, runDir);
      const panCmd = isWin ? 'pan.exe -a' : './pan -a';
      const panOutput = await this.commandExecutor.execute(panCmd, runDir);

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
      await this.tempFileService.removeDir(runDir);
    }
  }
}
