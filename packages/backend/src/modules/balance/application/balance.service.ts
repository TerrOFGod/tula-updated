import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { EvolutionConfig, BalanceJobStatus } from '../domain/balance.types';
import { GeneticOptimizer } from './genetic.optimizer';
import { ConfigService } from '@nestjs/config';
import { Result } from '../../../core/domain/result';
import Redis from 'ioredis';

@Injectable()
export class BalanceService {
  private readonly logger = new Logger(BalanceService.name);
  private readonly redis: Redis;

  constructor(
    @InjectQueue('balance') private readonly balanceQueue: Queue,
    private readonly geneticOptimizer: GeneticOptimizer,
    private readonly configService: ConfigService,
  ) {
    this.redis = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
    });
  }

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

    const job = await this.balanceQueue.add('optimize', body);
    return Result.ok(job.id!);
  }

  async getJobStatus(jobId: string): Promise<Result<BalanceJobStatus>> {
    const job = await this.balanceQueue.getJob(jobId);
    if (!job) {
      return Result.fail(new Error('Job not found'));
    }

    const isAborted = await this.redis.get(`abort:${jobId}`);
    if (isAborted === '1') {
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
    const job = await this.balanceQueue.getJob(jobId);
    if (!job) {
      return Result.fail(new Error('Job not found'));
    }
    const state = await job.getState();
    if (state === 'active' || state === 'waiting' || state === 'delayed') {
      await this.redis.set(`abort:${jobId}`, '1', 'EX', 86400); // Expiration 1 day
    }
    return Result.ok();
  }
}
