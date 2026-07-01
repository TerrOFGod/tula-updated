import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { GeneticOptimizer } from '../domain/services/genetic-optimizer';
import { EvolutionConfig } from '../domain/balance.types';
import { Logger } from '@nestjs/common';
import { AbortRepository } from '../infrastructure/abort.repository';

@Processor('balance')
export class BalanceProcessor extends WorkerHost {
  private readonly logger = new Logger(BalanceProcessor.name);

  constructor(
    private readonly geneticOptimizer: GeneticOptimizer,
    private readonly abortRepository: AbortRepository,
  ) {
    super();
  }

  async process(job: Job<EvolutionConfig, any, string>): Promise<any> {
    this.logger.log(`Starting processing job ${job.id}`);

    try {
      const result = await this.geneticOptimizer.runEvolution(job.data, {
        onProgress: async (progress) => {
          await job.updateProgress(progress);
        },
        checkAbort: async () => {
          return this.abortRepository.isAborted(job.id!);
        },
      });

      this.logger.log(`Job ${job.id} completed with fitness ${result.fitness}`);
      return result;
    } catch (err: any) {
      this.logger.error(`Job ${job.id} failed or aborted: ${err.message}`);
      throw err;
    } finally {
      await this.abortRepository.clearAbortKey(job.id!);
    }
  }
}
