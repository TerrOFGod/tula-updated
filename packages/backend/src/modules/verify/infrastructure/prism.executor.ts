import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { Result } from '../../../core/domain/result';
import { ExecutionFailedError } from '../../../core/domain/errors';
import { TemporaryFileService } from '../../../infrastructure/filesystem/temporary-file.service';
import { CommandExecutor } from '../../../infrastructure/process/command-executor';

@Injectable()
export class PrismExecutor {
  constructor(
    private readonly tempFileService: TemporaryFileService,
    private readonly commandExecutor: CommandExecutor
  ) {}

  async execute(code: string, formulas?: string[]): Promise<Result<any>> {
    const tempDir = await this.tempFileService.createTempDir('tula-prism-verify');
    const runId = crypto.randomUUID();
    const pmFilePath = await this.tempFileService.writeFile(tempDir, `model_${runId}.pm`, code);
    let propFilePath = '';

    try {
      let command = `prism "${pmFilePath}"`;
      if (formulas && formulas.length > 0) {
         const propsContent = formulas.join(';\n') + ';';
         propFilePath = await this.tempFileService.writeFile(tempDir, `model_${runId}.props`, propsContent);
         command += ` "${propFilePath}"`;
      } else {
        // Fallback: Extract property from comment
        const propMatch = code.match(/\/\/ PRISM PCTL Property:\n\/\/ (.*)/);
        const property = propMatch ? propMatch[1].trim() : '';
        if (property) {
           propFilePath = await this.tempFileService.writeFile(tempDir, `model_${runId}.props`, property);
           command += ` "${propFilePath}"`;
        }
      }

      const output = await this.commandExecutor.execute(command);
      let satisfied = false;
      let message = 'Verification completed.';
      let bulkResults: boolean[] = [];

      const resultMatches = [...output.matchAll(/Result:\s*(.+)/g)];
      if (resultMatches.length > 0) {
         bulkResults = resultMatches.map(m => {
           const resValue = m[1].trim().toLowerCase();
           return resValue === 'true' || (!isNaN(Number(resValue)) && Number(resValue) > 0);
         });
         
         // For single legacy checks
         const firstResult = resultMatches[0][1].trim().toLowerCase();
         if (firstResult === 'true') {
           satisfied = true;
           message = 'Property verified successfully with PRISM (PCTL).';
         } else if (firstResult === 'false') {
           satisfied = false;
           message = 'Property violated (Violation) according to PRISM.';
         } else {
           satisfied = true;
           message = `PRISM calculated probability: ${firstResult}`;
         }
      } else {
         if (output.includes('Error:')) {
            throw new Error('PRISM reported an error in the model.');
         }
         satisfied = true;
         message = 'PRISM execution finished, but no explicit boolean result was found.';
      }

      return Result.ok({ satisfied, message, output, bulkResults });
    } catch (err: unknown) {
      return Result.fail(new ExecutionFailedError((err as Error).message || 'PRISM Execution Failed'));
    } finally {
      await Promise.all([
        this.tempFileService.safeDelete(pmFilePath),
        propFilePath ? this.tempFileService.safeDelete(propFilePath) : Promise.resolve(),
      ]);
    }
  }
}
