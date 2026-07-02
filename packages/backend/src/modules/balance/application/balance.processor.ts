import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { OptimizerService } from './optimizer.service';
import { EvolutionConfig } from '../domain/balance.types';
import { Logger } from '@nestjs/common';
import { AbortService } from './abort.service';
import { OptimizationFailedError } from '../../../core/domain/errors';

@Processor('balance')
export class BalanceProcessor extends WorkerHost {
  private readonly logger = new Logger(BalanceProcessor.name);

  constructor(
    private readonly optimizerService: OptimizerService,
    private readonly abortService: AbortService,
  ) {
    super();
  }

  async process(job: Job<EvolutionConfig, any, string>): Promise<any> {
    this.logger.log(`Starting processing job ${job.id}`);

    try {
      const result = await this.optimizerService.optimize(job.data, {
        onProgress: async (progress) => {
          await job.updateProgress(progress);
        },
        checkAbort: async () => {
          return this.abortService.isAborted(job.id!);
        },
      });
      
      if (result.isFailure) {
        throw new OptimizationFailedError(result.error?.message || 'Optimization failed');
      }

      const fitness = result.getValue().fitness;
      this.logger.log(`Job ${job.id} completed with fitness ${fitness}`);
      return result.getValue();
    } catch (err: unknown) {
      this.logger.error(`Failed to process balance job ${job.id}: ${(err as Error).message}`, (err as Error).stack);
      throw err;
    } finally {
      await this.abortService.clearAbort(job.id!);
    }
  }
}
