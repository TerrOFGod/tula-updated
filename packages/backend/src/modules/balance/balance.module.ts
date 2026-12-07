import { Module } from '@nestjs/common';
import { BalanceController } from './api/balance.controller';
import { BalanceUseCase } from './application/balance.use-case';

import { BullModule } from '@nestjs/bullmq';
import { ConfigModule } from '@nestjs/config';
import { BalanceProcessor } from './application/balance.processor';
import { GeneticOptimizer } from './domain/services/genetic-optimizer';
import { FitnessEvaluator } from './domain/services/fitness-evaluator';
import { TreeEngineFactory } from './infrastructure/tree-engine.factory';
import { RedisJobStore } from './infrastructure/redis-job-store';
import { BullMQOptimizationQueue } from './infrastructure/bullmq-optimization-queue';
import { OPTIMIZATION_QUEUE } from './domain/optimization-queue.interface';
import { AbortRepository } from './infrastructure/abort.repository';
import { AbortService } from './application/abort.service';
import { OptimizerService } from './application/optimizer.service';
import { SIMULATION_ENGINE_FACTORY } from './domain/simulation-engine.interface';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'balance',
      defaultJobOptions: {
        removeOnComplete: { age: 3600, count: 1000 },
        removeOnFail: { age: 86400, count: 1000 },
      },
    }),
    ConfigModule,
  ],
  controllers: [BalanceController],
  providers: [
    RedisJobStore,
    {
      provide: OPTIMIZATION_QUEUE,
      useClass: BullMQOptimizationQueue,
    },
    AbortRepository,
    AbortService,
    OptimizerService,
    BalanceUseCase,
    BalanceProcessor,
    GeneticOptimizer,
    FitnessEvaluator,
    {
      provide: SIMULATION_ENGINE_FACTORY,
      useClass: TreeEngineFactory,
    },
  ],
})
export class BalanceModule {}
