import { Injectable, Inject, Logger } from '@nestjs/common';
import { EvolutionConfig, BalanceJobStatus } from '../domain/balance.types';
import { OptimizerService } from './optimizer.service';
import { Result } from '../../../core/domain/result';
import { OPTIMIZATION_QUEUE, OptimizationQueue } from '../domain/optimization-queue.interface';
import { AbortService } from './abort.service';
import { EntityNotFoundError, ValidationError } from '../../../core/domain/errors';

@Injectable()
export class BalanceUseCase {
  private readonly logger = new Logger(BalanceUseCase.name);

  constructor(
    @Inject(OPTIMIZATION_QUEUE)
    private readonly optimizationQueue: OptimizationQueue,
    private readonly abortService: AbortService,
    private readonly optimizerService: OptimizerService,
  ) {}

  async executeSync(body: EvolutionConfig): Promise<Result<any>> {
    if (!body.nodes || !body.edges || !body.parameters || !body.targets || body.targets.length === 0) {
      return Result.fail(new ValidationError('Missing required fields for balancing'));
    }
    return this.optimizerService.optimize(body);
  }

  async executeAsync(body: EvolutionConfig): Promise<Result<string>> {
    if (!body.nodes || !body.edges || !body.parameters || !body.targets || body.targets.length === 0) {
      return Result.fail(new ValidationError('Missing required fields for balancing'));
    }

    const { id } = await this.optimizationQueue.add('optimize', body);
    return Result.ok(id);
  }

  async getJobStatus(jobId: string): Promise<Result<BalanceJobStatus>> {
    const [job, isAborted] = await Promise.all([
      this.optimizationQueue.getStatus(jobId),
      this.abortService.isAborted(jobId),
    ]);
    if (!job) {
      return Result.fail(new EntityNotFoundError(`Job ${jobId} not found`));
    }

    if (isAborted) {
      return Result.ok({ id: jobId, status: 'aborted', progress: Number(job.progress) || 0 });
    }

    const state = await job.getState();
    return Result.ok({
      id: jobId,
      status: state as any,
      progress: Number(job.progress) || 0,
      result: job.returnvalue,
      error: job.failedReason,
    });
  }

  async abortJob(jobId: string): Promise<Result<void>> {
    const job = await this.optimizationQueue.getStatus(jobId);
    if (!job) {
      return Result.fail(new EntityNotFoundError(`Job ${jobId} not found`));
    }
    const state = await job.getState();
    if (state === 'active' || state === 'waiting' || state === 'delayed') {
      await this.abortService.markAsAborted(jobId);
    }
    return Result.ok();
  }
}
