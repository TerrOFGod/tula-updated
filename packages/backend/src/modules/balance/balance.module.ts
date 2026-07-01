import { Module } from '@nestjs/common';
import { BalanceController } from './api/balance.controller';
import { BalanceService } from './application/balance.service';

import { BullModule } from '@nestjs/bullmq';
import { ConfigModule } from '@nestjs/config';
import { BalanceProcessor } from './application/balance.processor';
import { GeneticOptimizer } from './domain/services/genetic-optimizer';
import { FitnessEvaluator } from './domain/services/fitness-evaluator';
import { TreeEngineFactory } from './infrastructure/tree-engine.factory';
import { RedisJobStore } from './infrastructure/redis-job-store';
import { QueueRepository } from './infrastructure/queue.repository';
import { AbortRepository } from './infrastructure/abort.repository';
import { SIMULATION_ENGINE_FACTORY } from './domain/simulation-engine.interface';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'balance',
    }),
    ConfigModule,
  ],
  controllers: [BalanceController],
  providers: [
    RedisJobStore,
    QueueRepository,
    AbortRepository,
    BalanceService,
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
