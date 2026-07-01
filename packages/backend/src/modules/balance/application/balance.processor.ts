import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { GeneticOptimizer } from './genetic.optimizer';
import { EvolutionConfig } from '../domain/balance.types';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Processor('balance')
export class BalanceProcessor extends WorkerHost {
  private readonly logger = new Logger(BalanceProcessor.name);
  private readonly redis: Redis;

  constructor(
    private readonly geneticOptimizer: GeneticOptimizer,
    private readonly configService: ConfigService,
  ) {
    super();
    this.redis = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
    });
  }

  async process(job: Job<EvolutionConfig, any, string>): Promise<any> {
    this.logger.log(`Starting processing job ${job.id}`);

    try {
      const result = await this.geneticOptimizer.runEvolution(job.data, {
        onProgress: async (progress) => {
          await job.updateProgress(progress);
        },
        checkAbort: async () => {
          const abortKey = await this.redis.get(`abort:${job.id}`);
          return abortKey === '1';
        },
      });

      this.logger.log(`Job ${job.id} completed with fitness ${result.fitness}`);
      return result;
    } catch (err: any) {
      this.logger.error(`Job ${job.id} failed or aborted: ${err.message}`);
      throw err;
    } finally {
      await this.redis.del(`abort:${job.id}`);
    }
  }
}
