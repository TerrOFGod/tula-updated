import { Injectable } from '@nestjs/common';
import { Result } from '../../../core/domain/result';
import { VerifyExecutionResult } from './nusmv.executor';
import { ExecutionFailedError } from '../../../core/domain/errors';

@Injectable()
export class PrismExecutor {
  async execute(code: string): Promise<Result<VerifyExecutionResult>> {
    // Skeleton implementation
    return Result.fail(new ExecutionFailedError('PRISM execution is not yet implemented.'));
  }
}
