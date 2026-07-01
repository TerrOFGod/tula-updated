import { Injectable, Logger } from '@nestjs/common';
import { EvolutionConfig, BalanceJobStatus } from '../domain/balance.types';
import { GeneticOptimizer } from '../domain/services/genetic-optimizer';
import { Result } from '../../../core/domain/result';
import { QueueRepository } from '../infrastructure/queue.repository';
import { AbortRepository } from '../infrastructure/abort.repository';

@Injectable()
export class BalanceService {
  private readonly logger = new Logger(BalanceService.name);

  constructor(
    private readonly queueRepository: QueueRepository,
    private readonly abortRepository: AbortRepository,
    private readonly geneticOptimizer: GeneticOptimizer,
  ) {}

  async balance(body: EvolutionConfig) {
    if (!body.nodes || !body.edges || !body.parameters || !body.targets || body.targets.length === 0) {
      return Result.fail(new Error('Missing required fields for balancing'));
    }
    const result = await this.geneticOptimizer.runEvolution(body);
    return Result.ok(result);
  }

  async startBalance(body: EvolutionConfig): Promise<Result<string>> {
    if (!body.nodes || !body.edges || !body.parameters || !body.targets || body.targets.length === 0) {
      return Result.fail(new Error('Missing required fields for balancing'));
    }

    const job = await this.queueRepository.addJob('optimize', body);
    return Result.ok(job.id!);
  }

  async getJobStatus(jobId: string): Promise<Result<BalanceJobStatus>> {
    const job = await this.queueRepository.getJob(jobId);
    if (!job) {
      return Result.fail(new Error('Job not found'));
    }

    const isAborted = await this.abortRepository.isAborted(jobId);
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
    const job = await this.queueRepository.getJob(jobId);
    if (!job) {
      return Result.fail(new Error('Job not found'));
    }
    const state = await job.getState();
    if (state === 'active' || state === 'waiting' || state === 'delayed') {
      await this.abortRepository.setAbortKey(jobId, 86400); // Expiration 1 day
    }
    return Result.ok();
  }
}
