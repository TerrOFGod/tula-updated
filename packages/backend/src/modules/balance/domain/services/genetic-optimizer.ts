import { Injectable } from '@nestjs/common';
import { FitnessEvaluator, buildFitnessContext } from './fitness-evaluator';
import { EvolutionConfig, EvolutionResult } from '../balance.types';

const yieldToEventLoop = () => new Promise<void>((resolve) => setImmediate(resolve));

@Injectable()
export class GeneticOptimizer {
  constructor(private readonly fitnessEvaluator: FitnessEvaluator) {}

  async runEvolution(
    config: EvolutionConfig,
    options?: {
      onProgress?: (progress: number) => Promise<void>;
      checkAbort?: () => Promise<boolean>;
    }
  ): Promise<EvolutionResult> {
    const {
      nodes,
      edges,
      parameters,
      targets,
      steps = 30,
      generations = 20,
      popSize = 12,
      offspringSize = 24,
    } = config;

    const fitnessCtx = buildFitnessContext(nodes, parameters, targets, steps);
    const paramStddevs = new Array<number>(parameters.length);
    for (let pIdx = 0; pIdx < parameters.length; pIdx++) {
      paramStddevs[pIdx] = (parameters[pIdx].max - parameters[pIdx].min) * 0.15;
    }
    let population: Array<{ params: Record<string, number>; fitness: number }> = [];
    const reports: Array<{ generation: number; bestFitness: number; avgFitness: number }> = [];

    // Initialize population
    for (let i = 0; i < popSize; i++) {
      if ((i & 3) === 0 && options?.checkAbort && await options.checkAbort()) throw new Error('Aborted');

      const pVector: Record<string, number> = {};
      for (let pIdx = 0; pIdx < parameters.length; pIdx++) {
        const p = parameters[pIdx];
        const val = p.min + Math.random() * (p.max - p.min);
        pVector[p.id] = Math.round(val);
      }
      const fitness = this.fitnessEvaluator.evaluate(nodes, edges, parameters, targets, pVector, steps, fitnessCtx);
      population.push({ params: pVector, fitness });
      if ((i & 3) === 3) {
        await yieldToEventLoop();
      }
    }

    population.sort((a, b) => a.fitness - b.fitness);

    for (let g = 0; g < generations; g++) {
      if (options?.checkAbort && await options.checkAbort()) throw new Error('Aborted');

      const bestFitness = population[0].fitness;
      const avgFitness = population.reduce((acc, ind) => acc + ind.fitness, 0) / population.length;
      reports.push({ generation: g, bestFitness, avgFitness });

      if (options?.onProgress) {
        await options.onProgress(Math.floor((g / generations) * 100));
      }

      if (bestFitness < 1e-5) {
        break;
      }

      const offspring: typeof population = [];

      for (let o = 0; o < offspringSize; o++) {
        const parentIdx = Math.floor(Math.random() * population.length);
        const parent = population[parentIdx];

        const mutatedParams = { ...parent.params };
        for (let pIdx = 0; pIdx < parameters.length; pIdx++) {
          const p = parameters[pIdx];
          if (Math.random() < 0.5) {
            const delta = (Math.random() * 2 - 1) * paramStddevs[pIdx];
            let newVal = mutatedParams[p.id] + delta;
            newVal = Math.max(p.min, Math.min(p.max, newVal));
            mutatedParams[p.id] = Math.round(newVal);
          }
        }

        const fitness = this.fitnessEvaluator.evaluate(nodes, edges, parameters, targets, mutatedParams, steps, fitnessCtx);
        offspring.push({ params: mutatedParams, fitness });
        if ((o & 3) === 3) {
          await yieldToEventLoop();
        }
      }

      const combined = [...population, ...offspring];
      combined.sort((a, b) => a.fitness - b.fitness);
      population = combined.slice(0, popSize);
      await yieldToEventLoop();
    }

    if (options?.onProgress) {
      await options.onProgress(100);
    }

    const bestSolution = population[0];

    return {
      bestParams: bestSolution.params,
      fitness: bestSolution.fitness,
      reports,
      message: `Optimization finished with fitness error: ${bestSolution.fitness.toFixed(4)}`,
    };
  }
}
