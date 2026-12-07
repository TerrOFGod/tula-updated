import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { TemporaryFileService } from '../../../infrastructure/filesystem/temporary-file.service';
import { CommandExecutor } from '../../../infrastructure/process/command-executor';
import { ExecutionFailedError } from '../../../core/domain/errors';
import { Result } from '../../../core/domain/result';

export interface VerifyExecutionResult {
  satisfied: boolean;
  message: string;
  output: string;
}

@Injectable()
export class NuSMVExecutor {
  constructor(
    private readonly tempFileService: TemporaryFileService,
    private readonly commandExecutor: CommandExecutor
  ) {}

  async execute(code: string): Promise<Result<VerifyExecutionResult>> {
    const tempDir = await this.tempFileService.createTempDir('tula-verify');
    const smvFilePath = await this.tempFileService.writeFile(tempDir, `model_${crypto.randomUUID()}.smv`, code);

    try {
      const output = await this.commandExecutor.execute(`NuSMV "${smvFilePath}"`);
      let satisfied = false;
      let message = '';
      if (output.includes('is true')) {
        satisfied = true;
        message = 'Property verified successfully with NuSMV (CTL).';
      } else if (output.includes('is false')) {
        satisfied = false;
        message = 'Property violated (Violation) according to NuSMV.';
      }
      return Result.ok({ satisfied, message, output });
    } catch (err: unknown) {
      return Result.fail(new ExecutionFailedError((err as Error).message || 'NuSMV Execution Failed'));
    } finally {
      await this.tempFileService.safeDelete(smvFilePath);
    }
  }


}
