import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { TreeBasedEngine } from '../core/simulation/tree/tree-engine';
import { SimNode, SimEdge } from '../core/simulation/core/types';
import { nanoid } from 'nanoid/non-secure';

interface TargetConfig {
  nodeId: string;
  targetValue: number;
  step: number;
  weight: number;
}

interface ParameterConfig {
  id: string;
  type: 'edge' | 'sourceRate';
  min: number;
  max: number;
}

interface BalanceJob {
  id: string;
  progress: number;
  status: 'running' | 'completed' | 'failed' | 'aborted';
  error?: string;
  result?: {
    bestParams: Record<string, number>;
    fitness: number;
    reports: Array<{ generation: number; bestFitness: number; avgFitness: number }>;
    message: string;
  };
  abortController: AbortController;
}

export interface BalanceJobStatus {
  id: string;
  status: 'running' | 'completed' | 'failed' | 'aborted';
  progress: number;
  error?: string;
  result?: any;
}

@Injectable()
export class BalanceService {
  private readonly logger = new Logger(BalanceService.name);
  private jobs = new Map<string, BalanceJob>();

  /**
   * Performs parameter balancing synchronously using a genetic algorithm.
   *
   * @param body Configuration for optimization targets and parameters
   */
  balance(body: {
    nodes: SimNode[];
    edges: SimEdge[];
    parameters: ParameterConfig[];
    targets: TargetConfig[];
    steps?: number;
    generations?: number;
    popSize?: number;
    offspringSize?: number;
  }) {
    const {
      nodes,
      edges,
      parameters,
      targets,
      steps = 30,
      generations = 20,
      popSize = 12,
      offspringSize = 24,
    } = body;

    if (!nodes || !edges || !parameters || !targets || targets.length === 0) {
      throw new BadRequestException('Missing required fields for balancing');
    }

    let population: Array<{ params: Record<string, number>; fitness: number }> = [];
    const reports: Array<{ generation: number; bestFitness: number; avgFitness: number }> = [];

    const evaluateFitness = (params: Record<string, number>): number => {
      const clonedNodes = nodes.map((n: SimNode) => {
        const pConfig = parameters.find((p: ParameterConfig) => p.id === n.id && p.type === 'sourceRate');
        if (pConfig && params[n.id] !== undefined) {
          return {
            ...n,
            data: { ...n.data, generationRate: params[n.id] },
          };
        }
        return n;
      });

      const clonedEdges = edges.map((e: SimEdge) => {
        const pConfig = parameters.find((p: ParameterConfig) => p.id === e.id && p.type === 'edge');
        if (pConfig && params[e.id] !== undefined) {
          return {
            ...e,
            data: { ...e.data, value: params[e.id] },
          };
        }
        return e;
      });

      const engine = new TreeBasedEngine(clonedNodes, clonedEdges);
      const history: Record<string, number[]> = {};

      for (let s = 0; s <= steps; s++) {
        clonedNodes.forEach((node: SimNode) => {
          if (node.type?.replace(/Node$/, '').toLowerCase() === 'pool') {
            const state = engine.getNodeState(node.id);
            const val = state && state.type === 'pool' ? state.value : 0;
            if (!history[node.id]) history[node.id] = [];
            history[node.id].push(val);
          }
        });

        if (s < steps) {
          const stepResult = engine.step();
          engine.executeTrees(stepResult.trees);
          engine.advanceTime();
        }
      }

      let totalError = 0;
      targets.forEach((tgt: TargetConfig) => {
        const poolHistory = history[tgt.nodeId] || [];
        const stepIndex = Math.min(tgt.step, poolHistory.length - 1);
        const actualVal = poolHistory[stepIndex] ?? 0;
        const diff = Math.abs(actualVal - tgt.targetValue);
        totalError += diff * tgt.weight;
      });

      // Regularization: prefer smaller parameters to minimize token count/throughput (faster animations)
      let regTerm = 0;
      parameters.forEach((p: ParameterConfig) => {
        const val = params[p.id] ?? 0;
        regTerm += Math.abs(val);
      });
      totalError += regTerm * 0.001;

      return totalError;
    };

    for (let i = 0; i < popSize; i++) {
      const pVector: Record<string, number> = {};
      parameters.forEach((p: ParameterConfig) => {
        const val = p.min + Math.random() * (p.max - p.min);
        pVector[p.id] = Math.round(val * 10000) / 10000;
      });
      const fitness = evaluateFitness(pVector);
      population.push({ params: pVector, fitness });
    }

    population.sort((a, b) => a.fitness - b.fitness);

    for (let g = 0; g < generations; g++) {
      const bestFitness = population[0].fitness;
      const avgFitness = population.reduce((acc, ind) => acc + ind.fitness, 0) / population.length;
      reports.push({ generation: g, bestFitness, avgFitness });

      if (bestFitness < 1e-5) {
        break;
      }

      const offspring: typeof population = [];

      for (let o = 0; o < offspringSize; o++) {
        const parentIdx = Math.floor(Math.random() * population.length);
        const parent = population[parentIdx];

        const mutatedParams = { ...parent.params };
        parameters.forEach((p: ParameterConfig) => {
          if (Math.random() < 0.5) {
            const stddev = (p.max - p.min) * 0.15;
            const delta = (Math.random() * 2 - 1) * stddev;
            let newVal = mutatedParams[p.id] + delta;
            newVal = Math.max(p.min, Math.min(p.max, newVal));
            mutatedParams[p.id] = Math.round(newVal * 10000) / 10000;
          }
        });

        const fitness = evaluateFitness(mutatedParams);
        offspring.push({ params: mutatedParams, fitness });
      }

      const combined = [...population, ...offspring];
      combined.sort((a, b) => a.fitness - b.fitness);
      population = combined.slice(0, popSize);
    }

    const bestSolution = population[0];

    return {
      bestParams: bestSolution.params,
      fitness: bestSolution.fitness,
      reports,
      message: `Optimization finished with fitness error: ${bestSolution.fitness.toFixed(4)}`,
    };
  }

  /**
   * Starts an asynchronous parameter balancing job and returns a jobId.
   *
   * @param body Configuration for optimization targets and parameters
   */
  startBalance(body: {
    nodes: SimNode[];
    edges: SimEdge[];
    parameters: ParameterConfig[];
    targets: TargetConfig[];
    steps?: number;
    generations?: number;
    popSize?: number;
    offspringSize?: number;
  }): string {
    const {
      nodes,
      edges,
      parameters,
      targets,
      steps = 30,
      generations = 20,
      popSize = 12,
      offspringSize = 24,
    } = body;

    if (!nodes || !edges || !parameters || !targets || targets.length === 0) {
      throw new BadRequestException('Missing required fields for balancing');
    }

    const jobId = nanoid();
    const abortController = new AbortController();

    const job: BalanceJob = {
      id: jobId,
      progress: 0,
      status: 'running',
      abortController,
    };

    this.jobs.set(jobId, job);

    this.runBalanceTaskWithRetry(jobId, {
      nodes,
      edges,
      parameters,
      targets,
      steps,
      generations,
      popSize,
      offspringSize,
    }).catch((err) => {
      this.logger.error(`Balance job ${jobId} failed after retries: ${err.message}`, err.stack);
      const currentJob = this.jobs.get(jobId);
      if (currentJob && currentJob.status === 'running') {
        currentJob.status = 'failed';
        currentJob.error = err.message;
      }
    });

    return jobId;
  }

  /**
   * Retrieves the current status and result of a balancing job.
   *
   * @param jobId Unique identifier of the balancing job
   */
  getJobStatus(jobId: string): BalanceJobStatus {
    const job = this.jobs.get(jobId);
    if (!job) {
      throw new NotFoundException(`Balance job with ID ${jobId} not found`);
    }
    return {
      id: job.id,
      status: job.status,
      progress: job.progress,
      error: job.error,
      result: job.result,
    };
  }

  /**
   * Aborts a running balancing job.
   *
   * @param jobId Unique identifier of the balancing job
   */
  abortJob(jobId: string): void {
    const job = this.jobs.get(jobId);
    if (!job) {
      throw new NotFoundException(`Balance job with ID ${jobId} not found`);
    }
    if (job.status === 'running') {
      job.abortController.abort();
      job.status = 'aborted';
    }
  }

  private async runBalanceTaskWithRetry(
    jobId: string,
    config: {
      nodes: SimNode[];
      edges: SimEdge[];
      parameters: ParameterConfig[];
      targets: TargetConfig[];
      steps: number;
      generations: number;
      popSize: number;
      offspringSize: number;
    },
    attempt: number = 1
  ): Promise<void> {
    try {
      await this.runBalanceTask(jobId, config);
    } catch (err) {
      const job = this.jobs.get(jobId);
      if (!job || job.abortController.signal.aborted || job.status === 'aborted') {
        throw err;
      }
      if (attempt < 3) {
        const delay = Math.pow(2, attempt) * 100;
        this.logger.warn(
          `Job ${jobId} failed (attempt ${attempt}/3). Retrying in ${delay}ms... Error: ${err.message}`
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        if (job.status === 'failed' || job.status === 'running') {
          job.status = 'running';
          job.error = undefined;
        }
        return this.runBalanceTaskWithRetry(jobId, config, attempt + 1);
      } else {
        throw err;
      }
    }
  }

  private async runBalanceTask(
    jobId: string,
    config: {
      nodes: SimNode[];
      edges: SimEdge[];
      parameters: ParameterConfig[];
      targets: TargetConfig[];
      steps: number;
      generations: number;
      popSize: number;
      offspringSize: number;
    }
  ): Promise<void> {
    const {
      nodes,
      edges,
      parameters,
      targets,
      steps,
      generations,
      popSize,
      offspringSize,
    } = config;

    const job = this.jobs.get(jobId);
    if (!job) return;

    let population: Array<{ params: Record<string, number>; fitness: number }> = [];
    const reports: Array<{ generation: number; bestFitness: number; avgFitness: number }> = [];

    const evaluateFitness = (params: Record<string, number>): number => {
      const clonedNodes = nodes.map((n: SimNode) => {
        const pConfig = parameters.find((p: ParameterConfig) => p.id === n.id && p.type === 'sourceRate');
        if (pConfig && params[n.id] !== undefined) {
          return {
            ...n,
            data: { ...n.data, generationRate: params[n.id] },
          };
        }
        return n;
      });

      const clonedEdges = edges.map((e: SimEdge) => {
        const pConfig = parameters.find((p: ParameterConfig) => p.id === e.id && p.type === 'edge');
        if (pConfig && params[e.id] !== undefined) {
          return {
            ...e,
            data: { ...e.data, value: params[e.id] },
          };
        }
        return e;
      });

      const engine = new TreeBasedEngine(clonedNodes, clonedEdges);
      const history: Record<string, number[]> = {};

      for (let s = 0; s <= steps; s++) {
        clonedNodes.forEach((node: SimNode) => {
          if (node.type?.replace(/Node$/, '').toLowerCase() === 'pool') {
            const state = engine.getNodeState(node.id);
            const val = state && state.type === 'pool' ? state.value : 0;
            if (!history[node.id]) history[node.id] = [];
            history[node.id].push(val);
          }
        });

        if (s < steps) {
          const stepResult = engine.step();
          engine.executeTrees(stepResult.trees);
          engine.advanceTime();
        }
      }

      let totalError = 0;
      targets.forEach((tgt: TargetConfig) => {
        const poolHistory = history[tgt.nodeId] || [];
        const stepIndex = Math.min(tgt.step, poolHistory.length - 1);
        const actualVal = poolHistory[stepIndex] ?? 0;
        const diff = Math.abs(actualVal - tgt.targetValue);
        totalError += diff * tgt.weight;
      });

      // Regularization: prefer smaller parameters to minimize token count/throughput (faster animations)
      let regTerm = 0;
      parameters.forEach((p: ParameterConfig) => {
        const val = params[p.id] ?? 0;
        regTerm += Math.abs(val);
      });
      totalError += regTerm * 0.001;

      return totalError;
    };

    const yieldToEventLoop = () => new Promise<void>((resolve) => setImmediate(resolve));

    for (let i = 0; i < popSize; i++) {
      if (job.abortController.signal.aborted) {
        job.status = 'aborted';
        return;
      }
      const pVector: Record<string, number> = {};
      parameters.forEach((p: ParameterConfig) => {
        const val = p.min + Math.random() * (p.max - p.min);
        pVector[p.id] = Math.round(val * 10000) / 10000;
      });
      const fitness = evaluateFitness(pVector);
      population.push({ params: pVector, fitness });
    }

    population.sort((a, b) => a.fitness - b.fitness);

    for (let g = 0; g < generations; g++) {
      if (job.abortController.signal.aborted) {
        job.status = 'aborted';
        return;
      }

      const bestFitness = population[0].fitness;
      const avgFitness = population.reduce((acc, ind) => acc + ind.fitness, 0) / population.length;
      reports.push({ generation: g, bestFitness, avgFitness });

      job.progress = Math.round(((g + 1) / generations) * 100);

      if (bestFitness < 1e-5) {
        job.progress = 100;
        break;
      }

      const offspring: typeof population = [];

      for (let o = 0; o < offspringSize; o++) {
        if (job.abortController.signal.aborted) {
          job.status = 'aborted';
          return;
        }

        const parentIdx = Math.floor(Math.random() * population.length);
        const parent = population[parentIdx];

        const mutatedParams = { ...parent.params };
        parameters.forEach((p: ParameterConfig) => {
          if (Math.random() < 0.5) {
            const stddev = (p.max - p.min) * 0.15;
            const delta = (Math.random() * 2 - 1) * stddev;
            let newVal = mutatedParams[p.id] + delta;
            newVal = Math.max(p.min, Math.min(p.max, newVal));
            mutatedParams[p.id] = Math.round(newVal * 10000) / 10000;
          }
        });

        const fitness = evaluateFitness(mutatedParams);
        offspring.push({ params: mutatedParams, fitness });
      }

      const combined = [...population, ...offspring];
      combined.sort((a, b) => a.fitness - b.fitness);
      population = combined.slice(0, popSize);

      await yieldToEventLoop();
    }

    const bestSolution = population[0];

    job.status = 'completed';
    job.result = {
      bestParams: bestSolution.params,
      fitness: bestSolution.fitness,
      reports,
      message: `Optimization finished with fitness error: ${bestSolution.fitness.toFixed(4)}`,
    };
  }
}
