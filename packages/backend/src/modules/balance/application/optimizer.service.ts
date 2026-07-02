import { Injectable } from '@nestjs/common';
import { GeneticOptimizer } from '../domain/services/genetic-optimizer';
import { EvolutionConfig } from '../domain/balance.types';
import { Result } from '../../../core/domain/result';

export interface OptimizationHooks {
  onProgress?: (progress: number) => Promise<void>;
  checkAbort?: () => Promise<boolean>;
}

@Injectable()
export class OptimizerService {
  constructor(private readonly geneticOptimizer: GeneticOptimizer) {}

  async optimize(config: EvolutionConfig, hooks?: OptimizationHooks): Promise<Result<any>> {
    try {
      const result = await this.geneticOptimizer.runEvolution(config, hooks);
      return Result.ok(result);
    } catch (error: any) {
      return Result.fail(error);
    }
  }
}

