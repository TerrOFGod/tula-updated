# Project Structure

```
backend/
  src/
    balance/
      balance.controller.ts
      balance.module.ts
      balance.service.ts
    core/
      clustering/
        louvain.ts
      deadlock/
        graph.ts
        tarjan.ts
      scenario/
        parser.ts
        reachability.ts
      simulation/
        core/
          edge-strategies/
            condition-utils.ts
          graph.ts
          types.ts
        tree/
          strategies/
            behavior-registry.ts
            consumer.behavior.ts
            delay.behavior.ts
            end.behavior.ts
            node-behavior.interface.ts
            pool.behavior.ts
          tree-builder.service.ts
          tree-builder.ts
          tree-engine.ts
          tree-executor.service.ts
          tree-types.ts
        utils.ts
      tests/
        deadlock.spec.ts
        engine.spec.ts
        transpilers.spec.ts
      verification/
        strategies/
          prism.strategy.ts
          promela.strategy.ts
          smv.strategy.ts
          types.ts
          uppaal.strategy.ts
          utils.ts
        transpilers/
          prism.ts
          promela.ts
          smv.ts
          xml-nta.ts
        dispatcher.ts
        registry.ts
    dto/
      balance.dto.ts
      shared-node-edge.dto.ts
      simulation.dto.ts
      verify.dto.ts
    simulation/
      simulation.controller.ts
      simulation.module.ts
      simulation.service.ts
    verify/
      verify.controller.ts
      verify.module.ts
      verify.service.ts
    app.module.ts
    main.ts
  jest.config.js
frontend/
  app/
    api/
      balance/
        route.ts
      simulation/
        clustering/
          route.ts
        deadlock/
          route.ts
        run/
          route.ts
        scenario/
          route.ts
        step/
          route.ts
      verify/
        route.ts
    features/
      abstractions/
        components/
          abstraction-concrete-config.tsx
          abstraction-editor.tsx
          abstraction-form.tsx
          abstraction-library-sidebar.tsx
          event-condition-editor.tsx
          event-editor.tsx
          event-effect-item.tsx
          event-list.tsx
          state-editor.tsx
          state-list.tsx
        factories/
          edge.factory.ts
          node-factories.ts
          reference-node.factory.ts
        hooks/
          use-abstraction-instantiation.ts
        services/
          build-event-graph.ts
          event-operator-strategies.ts
          graph-instantiation-builder.ts
        types/
          instantiation.types.ts
        types.ts
      canvas/
        components/
          analytics-sidebar.tsx
          eraser.tsx
          node-library-panel.tsx
          right-sidebar-trigger.tsx
          toolbar.tsx
          unified-canvas-hud.tsx
        hooks/
          eraser/
            use-eraser-intersections.ts
            use-eraser-renderer.ts
            use-eraser.ts
        flow.tsx
      edges/
        components/
          clickable-base-edge.tsx
          edge-controls.tsx
          edge-menu.tsx
          edge-particles.tsx
          edge-ui.tsx
          edge-value-input.tsx
          edge-view.tsx
        hooks/
          use-edge-animation.ts
          use-edge-handlers.ts
          use-edge-menu.ts
          use-edge-model.ts
          use-positionable-edge.ts
        model/
          edge.model.ts
          edge.types.ts
        edge-animation-bus.ts
        index.tsx
      forms/
        components/
          blocks/
            array-editor.tsx
            converter-prob-effects-editor.tsx
            converter-ratio-field.tsx
            enum-editor.tsx
            probabilistic-effects-editor.tsx
          fields/
            checkbox-field.tsx
            custom-field.tsx
            event-condition-group.tsx
            event-effect-group.tsx
            generate-event-graph-field.tsx
            number-field.tsx
            select-field.tsx
            text-field.tsx
            textarea-field.tsx
          renderers/
            array-sub-form-renderer.tsx
            tabs-field-renderer.tsx
          form-section.tsx
        hooks/
          use-entity-field-options.ts
          use-entity-options.ts
          use-form-field.ts
          use-select-field-options.ts
        model/
          form.model.ts
        registry/
          field-registry.tsx
        dynamic-form.tsx
        field-render-props.ts
      node-details/
        components/
          generate-event-graph-button.tsx
          node-details-analytics.tsx
          node-details-form.tsx
          node-details-header.tsx
        hooks/
          use-node-details-panel.ts
        model/
          node-details.model.ts
        node-details-modal.tsx
      nodes/
        components/
          draggable-node-wrapper.tsx
          draggable-node.tsx
          editable-name-toolbar.tsx
          node-content.tsx
          node-info-toolbar.tsx
          node-menu.tsx
          node-shell.tsx
          node-toolbars.tsx
          node-view.tsx
          reference-node-view.tsx
          spec-node-view.tsx
        context/
          node-editor-context.tsx
        factories/
          node-creator.registry.ts
        hooks/
          use-node-controller.ts
          use-node-details.ts
          use-node-drag-drop.ts
          use-node-model.ts
          use-parent-bounding-box.ts
        model/
          node.model.ts
          node.types.ts
        index.tsx
      templates/
        components/
          template-canvas.tsx
          template-card.tsx
          template-editor-view.tsx
          template-library-sidebar.tsx
          template-sidebar-trigger.tsx
        hooks/
          use-template-editor.ts
          use-template-expander.ts
          use-template-instantiation.ts
          use-template-library.ts
        model/
          template.types.ts
    shared/
      adapters/
        dom.adapter.ts
      config/
        node-config.ts
      hooks/
        node-details/
          use-node-details.ts
      types/
        node-details-types.ts
        xyflow.ts
      utils/
        flow-position.ts
        utils.ts
    store/
      slices/
        abstraction-slice.ts
        canvas-slice.ts
        drag-slice.ts
        edge-slice.ts
        node-slice.ts
        template-slice.ts
      store.ts
    globals.css
    layout.tsx
    page.tsx
    xy-theme.css
  components/
    ui/
      accordion.tsx
      badge.tsx
      button-group.tsx
      button.tsx
      card.tsx
      collapsible.tsx
      dialog.tsx
      input.tsx
      label.tsx
      right-sidebar-provider.tsx
      right-sidebar.tsx
      scroll-area.tsx
      select.tsx
      separator.tsx
      sheet.tsx
      sidebar.tsx
      skeleton.tsx
      switch.tsx
      tabs.tsx
      textarea.tsx
      toggle.tsx
      tooltip.tsx
  hooks/
    use-mobile.ts
  lib/
    schema-form/
      schemas/
        basics/
          basic-fields.ts
        spec/
          entity-schema.ts
          event-schema.ts
          operator-schema.ts
          rule-schema.ts
          state-schema.ts
        tula/
          consumer-schema.ts
          converter-schema.ts
          delay-schema.ts
          end-schema.ts
          gate-schema.ts
          pool-schema.ts
          source-schema.ts
          trigger-schema.ts
      form-schemas.ts
      layout-helpers.ts
      types.ts
    simulation/
      tree/
        hooks/
          use-simulation.ts
        tree-runtime.ts
    active-canvas-context.tsx
    concrete-config-guard.ts
    node-info-fields.ts
    utils.ts
shared/
  src/
    enums.ts
    index.ts
    simulation-types.ts
    simulation-utils.ts
docker-compose.yml
Dockerfile.backend
Dockerfile.frontend
```


## backend\src\balance\balance.controller.ts

```ts
import { Body, Controller, HttpCode, HttpStatus, Post, Get, Param, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { BalanceService } from './balance.service';
import { BalanceDto } from '../dto/balance.dto';

@ApiTags('Balance')
@Controller('balance')
export class BalanceController {
  constructor(
    @Inject(BalanceService)
    private readonly balanceService: BalanceService
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Calculate token balance synchronously' })
  @ApiResponse({ status: 200, description: 'Token balance computed successfully.' })
  balance(@Body() body: BalanceDto) {
    return this.balanceService.balance(body as any);
  }

  @Post('run')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start asynchronous balance job' })
  @ApiResponse({ status: 200, description: 'Asynchronous balance job started, returns jobId.' })
  startBalance(@Body() body: BalanceDto) {
    const jobId = this.balanceService.startBalance(body as any);
    return { jobId };
  }

  @Get('status/:jobId')
  @ApiOperation({ summary: 'Get status of asynchronous balance job' })
  @ApiParam({ name: 'jobId', description: 'Unique identifier of the balance job' })
  @ApiResponse({ status: 200, description: 'Returns current state, progress, and/or result of the job.' })
  getJobStatus(@Param('jobId') jobId: string) {
    return this.balanceService.getJobStatus(jobId);
  }

  @Post('abort/:jobId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Abort a running balance job' })
  @ApiParam({ name: 'jobId', description: 'Unique identifier of the balance job' })
  @ApiResponse({ status: 200, description: 'Aborts and cancels the job.' })
  abortJob(@Param('jobId') jobId: string) {
    this.balanceService.abortJob(jobId);
    return { status: 'aborted' };
  }
}
```


## backend\src\balance\balance.module.ts

```ts
import { Module } from '@nestjs/common';
import { BalanceController } from './balance.controller';
import { BalanceService } from './balance.service';

@Module({
  controllers: [BalanceController],
  providers: [BalanceService],
})
export class BalanceModule {}
```


## backend\src\balance\balance.service.ts

```ts
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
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

  // Synchronous balance method for backwards compatibility and tests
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
      throw new Error('Missing required fields for balancing');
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
      message: `Оптимизация завершена с ошибкой (fitness): ${bestSolution.fitness.toFixed(4)}`,
    };
  }

  // Asynchronous balance run returning a jobId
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
      throw new Error('Missing required fields for balancing');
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

    this.runBalanceTask(jobId, {
      nodes,
      edges,
      parameters,
      targets,
      steps,
      generations,
      popSize,
      offspringSize,
    }).catch((err) => {
      this.logger.error(`Balance job ${jobId} failed: ${err.message}`, err.stack);
      const currentJob = this.jobs.get(jobId);
      if (currentJob && currentJob.status === 'running') {
        currentJob.status = 'failed';
        currentJob.error = err.message;
      }
    });

    return jobId;
  }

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
      message: `Оптимизация завершена с ошибкой (fitness): ${bestSolution.fitness.toFixed(4)}`,
    };
  }
}
```


## backend\src\core\clustering\louvain.ts

```ts
/**
 * Community detection for game mechanics using Label Propagation Algorithm (LPA).
 * 
 * --- Formal Description ---
 * The algorithm partition a graph G = (V, E) into community sets by iteratively updating
 * node labels based on neighborhood consensus.
 * 
 * Mathematical Definition:
 * 1. Initialization:
 *    Let C_0(v) = v for all v in V, where C_t(v) is the community label of node v at iteration t.
 * 
 * 2. Propagation Step:
 *    At iteration t, for each node v in V in a randomized order (to prevent propagation bias):
 *      C_t(v) = argmax_{c} |{ w in Neighbors(v) | C_{t-1}(w) = c }|
 *    If there is a tie, the current label is preferred to minimize unnecessary label churn.
 * 
 * 3. Convergence / Termination:
 *    The algorithm terminates when C_t(v) = C_{t-1}(v) for all v in V (no changes), or when
 *    t reaches maxIterations (default: 10).
 * 
 * Complexity:
 *    Time: O(t * (V + E)) where t <= 10. This is O(V + E) linear time, which is highly suited for
 *    real-time client-side interactive clustering compared to standard modularity-based Louvain
 *    which has O(V * log V) or O(E * log V) complexity and significant aggregation overhead.
 * 
 * Note on Naming:
 *    Although named louvain.ts, the current implementation uses Label Propagation (LPA) for
 *    maximum performance and simplicity while providing robust modular grouping.
 * 
 * Groups nodes into subsystems (clusters) and assigns a unique pastel color to each subsystem.
 */
export function runCommunityDetection(
  nodes: { id: string }[],
  edges: { source: string; target: string }[]
): Record<string, string> {
  const communities: Record<string, string> = {};

  // 1. Initial status: each node is in its own community
  for (const node of nodes) {
    communities[node.id] = node.id;
  }

  // 2. Build undirected adjacency list for clustering
  const adj: Record<string, string[]> = {};
  for (const node of nodes) {
    adj[node.id] = [];
  }
  for (const edge of edges) {
    if (adj[edge.source] && adj[edge.target]) {
      adj[edge.source].push(edge.target);
      adj[edge.target].push(edge.source);
    }
  }

  const nodeIds = nodes.map((n) => n.id);
  const maxIterations = 10;

  for (let iter = 0; iter < maxIterations; iter++) {
    let changed = false;
    
    // Shuffle nodes to prevent bias
    const shuffled = [...nodeIds].sort(() => Math.random() - 0.5);

    for (const nodeId of shuffled) {
      const neighbors = adj[nodeId] || [];
      if (neighbors.length === 0) continue;

      // Count neighbor community distribution
      const counts: Record<string, number> = {};
      for (const neighborId of neighbors) {
        const comm = communities[neighborId];
        counts[comm] = (counts[comm] || 0) + 1;
      }

      // Pick the community with the highest frequency
      let maxComm = communities[nodeId];
      let maxCount = -1;

      for (const [comm, count] of Object.entries(counts)) {
        if (count > maxCount) {
          maxCount = count;
          maxComm = comm;
        }
      }

      if (communities[nodeId] !== maxComm) {
        communities[nodeId] = maxComm;
        changed = true;
      }
    }

    if (!changed) break;
  }

  // 3. Map community IDs to pastel color codes
  const palette = [
    "#ef4444", // Red-500
    "#3b82f6", // Blue-500
    "#10b981", // Emerald-500
    "#f59e0b", // Amber-500
    "#8b5cf6", // Violet-500
    "#ec4899", // Pink-500
    "#06b6d4", // Cyan-500
    "#14b8a6", // Teal-500
    "#f97316", // Orange-500
    "#64748b", // Slate-500
  ];

  const uniqueCommunities = Array.from(new Set(Object.values(communities)));
  const communityColors: Record<string, string> = {};

  uniqueCommunities.forEach((comm, idx) => {
    communityColors[comm] = palette[idx % palette.length];
  });

  const nodeColors: Record<string, string> = {};
  for (const nodeId of nodeIds) {
    const comm = communities[nodeId];
    nodeColors[nodeId] = communityColors[comm];
  }

  return nodeColors;
}
```


## backend\src\core\deadlock\graph.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { findSCCs } from "./tarjan";

/**
 * Builds a dependency graph from ReactFlow nodes and edges,
 * then runs Tarjan's SCC algorithm to detect deadlock cycles.
 */
export function detectDeadlocks(
  nodes: Node[],
  edges: Edge[]
): {
  cycles: string[][];
  deadlockedNodeIds: Set<string>;
  deadlockedEdgeIds: Set<string>;
} {
  const adj: Record<string, string[]> = {};

  // Initialize adjacency list for all active nodes
  for (const node of nodes) {
    if (!node.data?.hidden) {
      adj[node.id] = [];
    }
  }

  // Helper to safely add edge in adjacency list
  const addDependency = (from: string, to: string) => {
    if (adj[from] && adj[to]) {
      if (!adj[from].includes(to)) {
        adj[from].push(to);
      }
    }
  };

  // 1. Add connections from visual edges
  for (const edge of edges) {
    if (edge.source && edge.target) {
      addDependency(edge.source, edge.target);
    }
  }

  // 2. Add connections from Reference nodes to their targets
  for (const node of nodes) {
    if (node.type === "referenceNode" || node.data?.struct === "reference") {
      const targetNodeId = node.data?.targetNodeId as string | undefined;
      if (targetNodeId) {
        addDependency(node.id, targetNodeId);
      }
    }
  }

  // 3. Find strongly connected components (cycles)
  const cycles = findSCCs(adj);

  // 4. Extract all node and edge IDs involved in cycles
  const deadlockedNodeIds = new Set<string>();
  const deadlockedEdgeIds = new Set<string>();

  for (const cycle of cycles) {
    for (const nodeId of cycle) {
      deadlockedNodeIds.add(nodeId);
    }
  }

  // An edge is deadlocked if both its source and target are in the same cycle
  for (const edge of edges) {
    if (edge.source && edge.target) {
      // Find if they belong to the same cycle
      const matchingCycle = cycles.find(
        (cycle) => cycle.includes(edge.source) && cycle.includes(edge.target)
      );
      if (matchingCycle) {
        deadlockedEdgeIds.add(edge.id);
      }
    }
  }

  return {
    cycles,
    deadlockedNodeIds,
    deadlockedEdgeIds,
  };
}
```


## backend\src\core\deadlock\tarjan.ts

```ts
/**
 * Tarjan's algorithm to find Strongly Connected Components (SCC) in a directed graph.
 * Used for detecting structural deadlocks and loops in game mechanics.
 */
export function findSCCs(adj: Record<string, string[]>): string[][] {
  const indexes: Record<string, number> = {};
  const lowlinks: Record<string, number> = {};
  const onStack: Record<string, boolean> = {};
  const stack: string[] = [];
  let index = 0;
  const sccs: string[][] = [];

  function strongConnect(v: string) {
    indexes[v] = index;
    lowlinks[v] = index;
    index++;
    stack.push(v);
    onStack[v] = true;

    const neighbors = adj[v] || [];
    for (const w of neighbors) {
      if (indexes[w] === undefined) {
        strongConnect(w);
        lowlinks[v] = Math.min(lowlinks[v], lowlinks[w]);
      } else if (onStack[w]) {
        lowlinks[v] = Math.min(lowlinks[v], indexes[w]);
      }
    }

    if (lowlinks[v] === indexes[v]) {
      const scc: string[] = [];
      let w: string;
      do {
        w = stack.pop()!;
        onStack[w] = false;
        scc.push(w);
      } while (w !== v);
      
      // We are interested in actual cycles, so only return components
      // of size > 1 OR components of size 1 that have a self-loop.
      if (scc.length > 1 || (scc.length === 1 && neighbors.includes(scc[0]))) {
        sccs.push(scc);
      }
    }
  }

  // Iterate over all nodes in the adjacency list to handle disconnected subgraphs
  for (const v of Object.keys(adj)) {
    if (indexes[v] === undefined) {
      strongConnect(v);
    }
  }

  return sccs;
}
```


## backend\src\core\scenario\parser.ts

```ts
export interface Choice {
  text: string;
  target: string;
}

export type ScenarioGraph = Record<string, Choice[]>;

/**
 * Parses dialogue/quest scenario DSL into a directed graph of states and choices.
 *
 * Example syntax:
 * state Start {
 *   choice "Accept quest" -> Active;
 *   choice "Ignore" -> Start;
 * }
 * state Active {
 *   choice "Finish" -> Reward;
 *   choice "Abandon" -> Failed;
 * }
 */
export function parseScenario(dslText: string): ScenarioGraph {
  const graph: ScenarioGraph = {};
  const lines = dslText.split("\n");

  let currentStateName: string | null = null;

  for (let line of lines) {
    line = line.trim();

    // Skip comments and empty lines
    if (line.startsWith("//") || line.startsWith("#") || line.length === 0) {
      continue;
    }

    // Match "state StateName {"
    const stateStartMatch = line.match(/^state\s+([a-zA-Z0-9_]+)\s*\{/i);
    if (stateStartMatch) {
      currentStateName = stateStartMatch[1];
      graph[currentStateName] = [];
      continue;
    }

    // Match "choice 'Text' -> TargetState;"
    const choiceMatch = line.match(/^choice\s+"([^"]+)"\s*->\s*([a-zA-Z0-9_]+);?/i);
    if (choiceMatch && currentStateName) {
      const text = choiceMatch[1];
      const target = choiceMatch[2];
      graph[currentStateName].push({ text, target });
      continue;
    }

    // Match closing brace "}"
    if (line === "}" || line.startsWith("}")) {
      currentStateName = null;
      continue;
    }
  }

  return graph;
}
```


## backend\src\core\scenario\reachability.ts

```ts
import { ScenarioGraph } from "./parser";
import { findSCCs } from "../deadlock/tarjan";

export interface ReachabilityReport {
  reachableStates: string[];
  unreachableStates: string[];
  traps: string[]; // States that have no outgoing transitions (and aren't ending states)
  deadlocks: string[][]; // Cycles from which there is no escape (strongly connected components with no exit)
}

/**
 * Performs reachability diagnostics on a scenario graph.
 */
export function analyzeReachability(
  graph: ScenarioGraph,
  entryStateName = "Start"
): ReachabilityReport {
  const allStates = Object.keys(graph);
  
  // Set default entry state if "Start" doesn't exist, use the first key
  const startState = graph[entryStateName] ? entryStateName : allStates[0];

  const reachableStates: string[] = [];
  const unreachableStates: string[] = [];
  const traps: string[] = [];
  const deadlocks: string[][] = [];

  if (!startState) {
    return { reachableStates, unreachableStates: allStates, traps, deadlocks };
  }

  // 1. BFS to find all reachable states
  const queue: string[] = [startState];
  const visited = new Set<string>([startState]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    reachableStates.push(current);

    const choices = graph[current] || [];
    for (const choice of choices) {
      if (!visited.has(choice.target) && graph[choice.target]) {
        visited.add(choice.target);
        queue.push(choice.target);
      }
    }
  }

  // 2. Identify unreachable states
  allStates.forEach((state) => {
    if (!visited.has(state)) {
      unreachableStates.push(state);
    }
  });

  // 3. Identify traps (states with no choices / outgoing targets)
  allStates.forEach((state) => {
    const choices = graph[state] || [];
    if (choices.length === 0) {
      // If it is reachable and has no choices, it's an ending node (or a trap)
      // We flag it if its name doesn't contain end/finish/failed/win/lose keywords
      const lower = state.toLowerCase();
      const isEndingKeyword =
        lower.includes("end") ||
        lower.includes("finish") ||
        lower.includes("win") ||
        lower.includes("lose") ||
        lower.includes("fail");
      
      if (!isEndingKeyword) {
        traps.push(state);
      }
    }
  });

  // 4. Identify deadlocks (escapeless cycles) using SCC analysis on reachable states
  const reachableAdj: Record<string, string[]> = {};
  for (const state of reachableStates) {
    reachableAdj[state] = (graph[state] || []).map((choice) => choice.target);
  }

  const sccs = findSCCs(reachableAdj);
  for (const scc of sccs) {
    // Check if scc is a cycle (size > 1 OR size 1 with self loop)
    const isCycle = scc.length > 1 || (scc.length === 1 && (reachableAdj[scc[0]] || []).includes(scc[0]));
    if (!isCycle) continue;

    // Check if there is any transition to a state outside the SCC
    let hasExit = false;
    for (const node of scc) {
      const targets = reachableAdj[node] || [];
      for (const target of targets) {
        if (!scc.includes(target)) {
          hasExit = true;
          break;
        }
      }
      if (hasExit) break;
    }

    if (!hasExit) {
      deadlocks.push(scc);
    }
  }

  return {
    reachableStates,
    unreachableStates,
    traps,
    deadlocks,
  };
}
```


## backend\src\core\simulation\core\edge-strategies\condition-utils.ts

```ts
import { SimEdge } from "../../core/types";

/**
 * Проверяет, выполняется ли условие на ребре для переданного значения.
 * @param edge ребро с данными conditionOperator, conditionValue.
 * @param value текущее значение (число или строка для enum).
 * @param poolType тип пула-источника ('int', 'enum', 'list').
 */
export function evaluateEdgeCondition(
  edge: SimEdge,
  value: number | string,
  poolType: string
): boolean {
  if ((edge.data?.edgeSubtype as string | undefined) !== 'conditional') return true; // не условное – пропускаем

  const operator = (edge.data?.conditionOperator as string | undefined) ?? '==';
  const conditionVal = (edge.data?.conditionValue as string | undefined) ?? '';

  if (poolType === 'int') {
    const numValue = typeof value === 'number' ? value : parseFloat(value as string);
    const targetNum = parseFloat(conditionVal);
    if (isNaN(numValue) || isNaN(targetNum)) return false;
    switch (operator) {
      case '==': return numValue === targetNum;
      case '!=': return numValue !== targetNum;
      case '<':  return numValue < targetNum;
      case '<=': return numValue <= targetNum;
      case '>':  return numValue > targetNum;
      case '>=': return numValue >= targetNum;
      default: return false;
    }
  } else if (poolType === 'enum') {
    // Для enum условие – точное совпадение со значением из conditionValue
    return String(value) === conditionVal;
  }
  // list не поддерживается
  return false;
}
```


## backend\src\core\simulation\core\graph.ts

```ts
import * as SimTypes from "./types";

// lib/simulation/core/graph.ts
export interface SimGraph {
  nodes: Map<SimTypes.NodeId, SimTypes.SimNode>;
  edges: Map<SimTypes.EdgeId, SimTypes.SimEdge>;
  outgoing: Map<SimTypes.NodeId, SimTypes.EdgeId[]>;
  incoming: Map<SimTypes.NodeId, SimTypes.EdgeId[]>;
}

export function buildGraph(nodes: SimTypes.SimNode[], edges: SimTypes.SimEdge[]): SimGraph {
  const g: SimGraph = {
    nodes: new Map(),
    edges: new Map(),
    outgoing: new Map(),
    incoming: new Map(),
  };
  nodes.forEach(n => {
    g.nodes.set(n.id, n);
    g.outgoing.set(n.id, []);
    g.incoming.set(n.id, []);
  });
  edges.forEach(e => {
    g.edges.set(e.id, e);
    g.outgoing.get(e.source)?.push(e.id);
    g.incoming.get(e.target)?.push(e.id);
  });
  return g;
}
```


## backend\src\core\simulation\core\types.ts

```ts
export * from "shared";
```


## backend\src\core\simulation\tree\strategies\behavior-registry.ts

```ts
import { NodeBehaviorStrategy } from "./node-behavior.interface";
import { PoolBehaviorStrategy } from "./pool.behavior";
import { DelayBehaviorStrategy } from "./delay.behavior";
import { ConsumerBehaviorStrategy } from "./consumer.behavior";
import { EndBehaviorStrategy } from "./end.behavior";

export class NodeBehaviorRegistry {
  private static instance: NodeBehaviorRegistry;
  private behaviors = new Map<string, NodeBehaviorStrategy>();

  private constructor() {
    this.behaviors.set("pool", new PoolBehaviorStrategy());
    this.behaviors.set("delay", new DelayBehaviorStrategy());
    this.behaviors.set("consumer", new ConsumerBehaviorStrategy());
    this.behaviors.set("end", new EndBehaviorStrategy());
  }

  public static getInstance(): NodeBehaviorRegistry {
    if (!NodeBehaviorRegistry.instance) {
      NodeBehaviorRegistry.instance = new NodeBehaviorRegistry();
    }
    return NodeBehaviorRegistry.instance;
  }

  public getBehavior(nodeType: string): NodeBehaviorStrategy | undefined {
    return this.behaviors.get(nodeType.toLowerCase());
  }
}
```


## backend\src\core\simulation\tree\strategies\consumer.behavior.ts

```ts
import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { clampInt, getNodeType } from "../../utils";

export class ConsumerBehaviorStrategy implements NodeBehaviorStrategy {
  deposit(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    depositContext?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    }
  ): void {
    const targetPoolId =
      typeof depositContext?.targetPoolId === "string" &&
      depositContext.targetPoolId.trim().length > 0
        ? depositContext.targetPoolId.trim()
        : undefined;

    if (!targetPoolId) return;

    const poolNode = context.getNode(targetPoolId);
    if (!poolNode || getNodeType(poolNode) !== "pool") return;
    if (poolNode.data?.const === true) return;

    const poolState = context.getNodeState(targetPoolId);
    if (!poolState || poolState.type !== "pool") return;

    const delta = clampInt(amount);
    const nextValue = Math.max(0, poolState.value - delta);
    poolState.value = nextValue;
    context.setNodeState(targetPoolId, poolState);

    context.commitNodePatch(targetPoolId, {
      value: nextValue,
      label: String(nextValue),
    });
  }
}
```


## backend\src\core\simulation\tree\strategies\delay.behavior.ts

```ts
import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { clampInt } from "../../utils";

export class DelayBehaviorStrategy implements NodeBehaviorStrategy {
  withdraw(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    bufferEntryId?: string
  ): void {
    if (!bufferEntryId) return;

    const node = context.getNode(nodeId);
    if (!node) return;

    const state = context.getNodeState(nodeId);
    if (!state || state.type !== "delay") return;

    const entry = state.buffer.find((e) => e.id === bufferEntryId);
    if (!entry || entry.amount <= 0 || entry.remainingSteps > 0) return;

    const delta = clampInt(amount);
    entry.amount -= delta;
    if (entry.amount <= 0) {
      state.buffer = state.buffer.filter((e) => e.id !== bufferEntryId);
    }

    context.setNodeState(nodeId, state);
    context.commitNodePatch(nodeId, {
      bufferSize: state.buffer.length,
      readyCount: state.buffer.filter(
        (e) => e.remainingSteps <= 0 && e.amount > 0
      ).length,
    });
  }

  deposit(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number
  ): void {
    const node = context.getNode(nodeId);
    if (!node) return;

    const delaySteps =
      typeof node.data?.delaySteps === "number"
        ? node.data.delaySteps
        : typeof node.data?.delay === "number"
        ? node.data.delay
        : 1;

    let state = context.getNodeState(nodeId);
    if (!state || state.type !== "delay") {
      state = { type: "delay", buffer: [] };
      context.setNodeState(nodeId, state);
    }

    const delta = clampInt(amount);
    state.buffer.push({
      id:
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      amount: delta,
      remainingSteps: Math.max(0, Math.floor(delaySteps)),
    });

    context.setNodeState(nodeId, state);
    context.commitNodePatch(nodeId, {
      bufferSize: state.buffer.length,
      readyCount: state.buffer.filter(
        (e) => e.remainingSteps <= 0 && e.amount > 0
      ).length,
    });
  }
}
```


## backend\src\core\simulation\tree\strategies\end.behavior.ts

```ts
import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { SimNode } from "../../core/types";
import { TreeCommitEvent } from "../tree-types";

export class EndBehaviorStrategy implements NodeBehaviorStrategy {
  finalize(
    context: NodeBehaviorEngineContext,
    node: SimNode,
    events: TreeCommitEvent[]
  ): void {
    const endType = String(node.data?.endType ?? "draw").toLowerCase();
    const result =
      endType === "win" || endType === "lose" || endType === "draw"
        ? endType
        : "draw";

    events.push({
      type: "GAME_END",
      nodeId: node.id,
      result,
    });
  }
}
```


## backend\src\core\simulation\tree\strategies\node-behavior.interface.ts

```ts
import { SimNode, NodeState } from "../../core/types";
import { TreeCommitEvent } from "../tree-types";

export interface NodeBehaviorEngineContext {
  getNode(nodeId: string): SimNode | undefined;
  getNodeState(nodeId: string): NodeState | undefined;
  setNodeState(nodeId: string, state: NodeState): void;
  commitNodePatch(nodeId: string, data: Record<string, unknown>): void;
  pushEvent(event: TreeCommitEvent): void;
}

export interface NodeBehaviorStrategy {
  withdraw?(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    bufferEntryId?: string
  ): void;

  deposit?(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number,
    depositContext?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    }
  ): void;

  finalize?(
    context: NodeBehaviorEngineContext,
    node: SimNode,
    events: TreeCommitEvent[]
  ): void;
}
```


## backend\src\core\simulation\tree\strategies\pool.behavior.ts

```ts
import {
  NodeBehaviorStrategy,
  NodeBehaviorEngineContext,
} from "./node-behavior.interface";
import { clampInt } from "../../utils";

export class PoolBehaviorStrategy implements NodeBehaviorStrategy {
  withdraw(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number
  ): void {
    const node = context.getNode(nodeId);
    if (!node) return;

    if (node.data?.const === true) return;
    const state = context.getNodeState(nodeId);
    if (!state || state.type !== "pool") return;

    const delta = clampInt(amount);
    const nextValue = Math.max(0, state.value - delta);
    state.value = nextValue;
    context.setNodeState(nodeId, state);

    context.commitNodePatch(nodeId, {
      value: nextValue,
      label: String(nextValue),
    });
  }

  deposit(
    context: NodeBehaviorEngineContext,
    nodeId: string,
    amount: number
  ): void {
    const node = context.getNode(nodeId);
    if (!node) return;

    if (node.data?.const === true) return;
    const state = context.getNodeState(nodeId);
    if (!state || state.type !== "pool") return;

    const delta = clampInt(amount);
    const nextValue = Math.max(0, state.value + delta);
    state.value = nextValue;
    context.setNodeState(nodeId, state);

    context.commitNodePatch(nodeId, {
      value: nextValue,
      label: String(nextValue),
    });
  }
}
```


## backend\src\core\simulation\tree\tree-builder.service.ts

```ts
import { buildTransferForest, groupTreesByPriority } from "./tree-builder";
import { TreeBuildContext, TransferTreeNode } from "./tree-types";

export class TreeBuilderService {
  public buildForest(ctx: TreeBuildContext): TransferTreeNode[] {
    return buildTransferForest(ctx);
  }

  public groupTrees(trees: TransferTreeNode[]): TransferTreeNode[][] {
    return groupTreesByPriority(trees);
  }
}
```


## backend\src\core\simulation\tree\tree-builder.ts

```ts
import { EdgeBlock, EdgeSubtype } from "shared";
import { evaluateEdgeCondition } from "../core/edge-strategies/condition-utils";
import { SimEdge, SimNode, NodeState, DelaySimState } from "../core/types";
import {
  TreeBuildContext,
  TransferTreeNode,
  TreeNodePriority,
} from "./tree-types";
import { clampInt, getNodeType, isConditionalEdge, isModifierEdge, isProbabilisticEdge, isTriggerEdge, resolveEdgeValue } from "../utils";

const DEFAULT_RANDOM = () => Math.random();


function getRandom(ctx: TreeBuildContext): number {
  return ctx.random ? ctx.random() : DEFAULT_RANDOM();
}

function getPoolStateValue(
  node: SimNode,
  state: NodeState | undefined,
): number {
  if (state && state.type === "pool") {
    return clampInt(state.value);
  }
  const value =
    typeof node.data?.value === "number"
      ? node.data.value
      : typeof node.data?.initialValue === "number"
        ? node.data.initialValue
        : 0;
  return clampInt(value);
}

/**
 * Применяет модификатор: копирует текущее значение пула-источника
 * в целевой узел (sendAmount для Pool или consumptionAmount для Consumer).
 */
function applyModifierEdge(
  sourceNode: SimNode,
  edge: SimEdge,
  ctx: TreeBuildContext
): void {
  const targetNode = ctx.graph.nodes.get(edge.target);
  if (!targetNode) return;

  const sourceType = getNodeType(sourceNode);
  if (sourceType !== "pool") return; // только от пула

  const targetType = getNodeType(targetNode);
  if (targetType !== "pool" && targetType !== "consumer") return;

  // Получаем текущее значение пула-источника
  const state = ctx.nodeStates.get(sourceNode.id);
  let sourceValue = 0;
  if (state && state.type === "pool") {
    sourceValue = state.value;
  } else {
    sourceValue =
      typeof sourceNode.data?.value === "number" ? sourceNode.data.value : 0;
  }
  if (sourceValue <= 0) return;

  if (targetType === "pool") {
    const outgoing = getOutgoingEdges(ctx, targetNode.id).filter(e => !isTriggerEdge(e) && !isModifierEdge(e));
    for (const outEdge of outgoing) {
      if (outEdge.data?.value !== sourceValue) {
        if (!outEdge.data) outEdge.data = {};
        outEdge.data.value = sourceValue;
        ctx.commitStore?.(outEdge.id, { value: sourceValue });
      }
    }
  } else if (targetType === "consumer") {
    const incomingIds = ctx.graph.incoming.get(targetNode.id) ?? [];
    const incoming = incomingIds
      .map(id => ctx.graph.edges.get(id))
      .filter((e): e is SimEdge => {
        if (!e) return false;
        return !isTriggerEdge(e) && !isModifierEdge(e);
      });
    for (const inEdge of incoming) {
      if (inEdge.data?.value !== sourceValue) {
        if (!inEdge.data) inEdge.data = {};
        inEdge.data.value = sourceValue;
        ctx.commitStore?.(inEdge.id, { value: sourceValue });
      }
    }
  }
}

function getDelayState(
  state: NodeState | undefined,
): DelaySimState | undefined {
  return state && state.type === "delay" ? state : undefined;
}

function getOutgoingEdges(ctx: TreeBuildContext, nodeId: string): SimEdge[] {
  const edgeIds = ctx.graph.outgoing.get(nodeId) ?? [];
  return edgeIds
    .map((edgeId) => ctx.graph.edges.get(edgeId))
    .filter((edge): edge is SimEdge => Boolean(edge));
}

function makeTreeNodeId(
  sourceId: string,
  targetId: string,
  edgeId: string,
  path: string,
): string {
  return `${sourceId}→${targetId}#${edgeId}${path ? `@${path}` : ""}`;
}

function getEdgeWeight(edge: SimEdge): number {
  const data = edge.data ?? {};
  const explicit = data.probabilityValue ?? data.probability;
  if (
    typeof explicit === "number" &&
    Number.isFinite(explicit) &&
    explicit > 0
  ) {
    return explicit;
  }
  return 1;
}

function splitEqually(amount: number, count: number): number[] {
  const safeAmount = clampInt(amount);
  if (count <= 0 || safeAmount <= 0) return [];
  const base = Math.floor(safeAmount / count);
  let remainder = safeAmount % count;
  return Array.from({ length: count }, () => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    return base + extra;
  });
}

function splitByProbability(
  amount: number,
  edges: SimEdge[],
): Map<string, number> {
  const safeAmount = clampInt(amount);
  const result = new Map<string, number>();
  if (safeAmount <= 0 || edges.length === 0) return result;

  const weights = edges.map((edge) => Math.max(0, getEdgeWeight(edge)));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  if (totalWeight <= 0) {
    const even = splitEqually(safeAmount, edges.length);
    edges.forEach((edge, idx) => result.set(edge.id, even[idx] ?? 0));
    return result;
  }

  let allocated = 0;
  edges.forEach((edge, idx) => {
    const raw = (safeAmount * weights[idx]) / totalWeight;
    const value = Math.floor(raw);
    result.set(edge.id, value);
    allocated += value;
  });

  let remainder = safeAmount - allocated;
  if (remainder > 0) {
    const strongestWeight = Math.max(...weights);
    const strongestIndex = weights.findIndex(
      (weight) => weight === strongestWeight,
    );
    const strongestEdge = edges[strongestIndex] ?? edges[0];
    result.set(
      strongestEdge.id,
      (result.get(strongestEdge.id) ?? 0) + remainder,
    );
  }

  return result;
}

function splitProportionally(
  amount: number,
  targets: Array<{ edge: SimEdge; desired: number }>,
): Map<string, number> {
  const result = new Map<string, number>();
  const totalDesired = targets.reduce((sum, t) => sum + t.desired, 0);
  if (amount <= 0 || totalDesired <= 0) {
    targets.forEach(t => result.set(t.edge.id, 0));
    return result;
  }
  let allocated = 0;
  targets.forEach(t => {
    const share = Math.floor((amount * t.desired) / totalDesired);
    result.set(t.edge.id, share);
    allocated += share;
  });
  let remainder = amount - allocated;
  if (remainder > 0 && targets.length > 0) {
    const sorted = [...targets].sort((a, b) => b.desired - a.desired);
    const top = sorted[0];
    result.set(top.edge.id, (result.get(top.edge.id) ?? 0) + remainder);
  }
  return result;
}

function getEdgeGenerationAmount(
  node: SimNode,
  edge: SimEdge,
  ctx: TreeBuildContext,
): number {
  const distributionType = String(
    node.data?.distributionType ?? "deterministic",
  ).toLowerCase();

  if (distributionType === "temporal") {
    const startTurn =
      typeof node.data?.startTurn === "number" ? node.data.startTurn : 0;
    const interval =
      typeof node.data?.interval === "number" ? node.data.interval : 1;
    if (ctx.time < startTurn) return 0;
    if (interval <= 0) return 0;
    if ((ctx.time - startTurn) % interval !== 0) return 0;
  }

  const baseRate = resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));

  if (distributionType === "normal") {
    const mean =
      typeof node.data?.mean === "number" ? node.data.mean : baseRate;
    const stddev =
      typeof node.data?.stddev === "number"
        ? node.data.stddev
        : Math.max(0, mean * 0.1);
    const u1 = Math.max(1e-9, getRandom(ctx));
    const u2 = Math.max(1e-9, getRandom(ctx));
    const boxMuller =
      Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return clampInt(mean + boxMuller * stddev);
  }

  if (distributionType === "exponential") {
    const rate =
      typeof node.data?.rate === "number" && node.data.rate > 0
        ? node.data.rate
        : 1;
    const u = Math.max(1e-9, getRandom(ctx));
    return clampInt(-Math.log(1 - u) / rate);
  }

  return clampInt(baseRate);
}

function getConverterOutgoingAmountForEdge(
  converterNode: SimNode,
  incomingEdge: SimEdge,
  outgoingEdge: SimEdge,
  incomingAmount: number,
  ctx: TreeBuildContext,
): number {
  const inVal = resolveEdgeValue(incomingEdge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
  const outVal = resolveEdgeValue(outgoingEdge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
  const ratio = inVal > 0 ? (outVal / inVal) : outVal;
  return clampInt(incomingAmount * ratio);
}

function buildOutgoingAllocations(
  sourceNode: SimNode,
  amount: number,
  ctx: TreeBuildContext,
  outgoingEdges: SimEdge[],
): Array<{ edge: SimEdge; amount: number; isTrigger: boolean }> {
  const resourceEdges = outgoingEdges.filter((edge) => !isTriggerEdge(edge));
  const triggerEdges = outgoingEdges.filter(isTriggerEdge);
  const allocations: Array<{
    edge: SimEdge;
    amount: number;
    isTrigger: boolean;
  }> = [];

  for (const edge of triggerEdges) {
    allocations.push({ edge, amount: 1, isTrigger: true });
  }

  // ---- Модификаторы: применяем мгновенно и исключаем из resourceEdges ----
  const modifierEdges = resourceEdges.filter(isModifierEdge);
  for (const edge of modifierEdges) {
    applyModifierEdge(sourceNode, edge, ctx);
  }
  const nonModifierEdges = resourceEdges.filter(
    (edge) => !isModifierEdge(edge)
  );

  if (nonModifierEdges.length === 0) {
    return allocations; // только trigger и модификаторы
  }

  if (nonModifierEdges.length === 0) {
    return allocations;
  }

  const activeConditionalEdges = nonModifierEdges.filter(
    (edge) =>
      isConditionalEdge(edge) &&
      evaluateEdgeCondition(
        edge,
        amount,
        String(sourceNode.data?.type ?? "int"),
      ),
  );
  if (activeConditionalEdges.length > 0) {
    const shares = splitEqually(amount, activeConditionalEdges.length);
    activeConditionalEdges.forEach((edge, idx) => {
      const share = shares[idx] ?? 0;
      if (share > 0)
        allocations.push({ edge, amount: share, isTrigger: false });
    });
    return allocations;
  }

  const probabilisticEdges = nonModifierEdges.filter(isProbabilisticEdge);
  if (probabilisticEdges.length > 0) {
    const split = splitByProbability(amount, probabilisticEdges);
    probabilisticEdges.forEach((edge) => {
      const share = split.get(edge.id) ?? 0;
      if (share > 0)
        allocations.push({ edge, amount: share, isTrigger: false });
    });
    return allocations;
  }

  if (getNodeType(sourceNode) === "source") {
    nonModifierEdges.forEach((edge) => {
      allocations.push({ edge, amount: clampInt(amount), isTrigger: false });
    });
    return allocations;
  }

  if (getNodeType(sourceNode) === "pool") {
    const edgeDesired = nonModifierEdges.map(edge => resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values())));
    const targets = nonModifierEdges.map((edge, idx) => ({ edge, desired: edgeDesired[idx] }));
    const allocated = splitProportionally(amount, targets);
    nonModifierEdges.forEach((edge) => {
      const share = allocated.get(edge.id) ?? 0;
      if (share > 0) allocations.push({ edge, amount: share, isTrigger: false });
    });
    return allocations;
  }

  const shares = splitEqually(amount, nonModifierEdges.length);
  nonModifierEdges.forEach((edge, idx) => {
    const share = shares[idx] ?? 0;
    if (share > 0) allocations.push({ edge, amount: share, isTrigger: false });
  });

  return allocations;
}

function buildSubtreeForEdge(
  sourceNode: SimNode,
  targetNode: SimNode,
  edge: SimEdge,
  amount: number,
  priority: TreeNodePriority,
  ctx: TreeBuildContext,
  ancestry: string[],
  path: string,
): TransferTreeNode | null {
  const targetType = getNodeType(targetNode);
  const incomingAmount = clampInt(amount);
  if (incomingAmount <= 0) return null;

  if (isModifierEdge(edge)) {
    return null; // модификатор не создаёт поддерева
  }

  const currentPath = `${path}/${edge.id}`;
  const treeNode: TransferTreeNode = {
    id: makeTreeNodeId(sourceNode.id, targetNode.id, edge.id, currentPath),
    sourceId: sourceNode.id,
    targetId: targetNode.id,
    edgeId: edge.id,
    amount: incomingAmount,
    priority,
    skipWithdraw: Boolean(false),
    isTrigger: Boolean(
      isTriggerEdge(edge) || targetType === "trigger",
    ),
    children: [],
    sourceType: getNodeType(sourceNode),
    targetType,
    edgeBlock: String(edge.data?.edgeBlock ?? EdgeBlock.Resource),
    edgeSubtype: String(edge.data?.edgeSubtype ?? EdgeSubtype.Default),
    path: currentPath,
  };

  if (ancestry.includes(targetNode.id)) {
    return treeNode;
  }

  const nextAncestry = [...ancestry, targetNode.id];

  if (targetType === "consumer") {
    treeNode.skipWithdraw = false;
    const limit = resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
    const cappedAmount = Math.min(incomingAmount, Math.max(1, Math.floor(limit)));
    treeNode.amount = cappedAmount;
    return treeNode;
  }

  if (targetType === "delay") {
    return treeNode;
  }

  if (targetType === "end") {
    return treeNode;
  }

  if (targetType === "converter") {
    const outgoingEdges = getOutgoingEdges(ctx, targetNode.id).filter(e => !isModifierEdge(e) && !isTriggerEdge(e));
    const childTrees: TransferTreeNode[] = [];
    
    for (const outEdge of outgoingEdges) {
      const outAmount = getConverterOutgoingAmountForEdge(targetNode, edge, outEdge, incomingAmount, ctx);
      if (outAmount > 0) {
        const targetChild = ctx.graph.nodes.get(outEdge.target);
        if (targetChild) {
          const subtree = buildSubtreeForEdge(
            targetNode,
            targetChild,
            outEdge,
            outAmount,
            priority,
            ctx,
            nextAncestry,
            currentPath
          );
          if (subtree) childTrees.push(subtree);
        }
      }
    }
    
    const triggerEdges = getOutgoingEdges(ctx, targetNode.id).filter(isTriggerEdge);
    for (const trigEdge of triggerEdges) {
      const targetChild = ctx.graph.nodes.get(trigEdge.target);
      if (targetChild) {
        const subtree = buildSubtreeForEdge(
          targetNode,
          targetChild,
          trigEdge,
          1,
          priority,
          ctx,
          nextAncestry,
          currentPath
        );
        if (subtree) childTrees.push(subtree);
      }
    }
    
    treeNode.children = childTrees;
    return treeNode;
  }

  let outgoingAmount = incomingAmount;

  if (targetType === "trigger") {
    outgoingAmount = 1;
  }

  const childTrees = buildOutgoingTreesFromNode(
    targetNode,
    outgoingAmount,
    priority,
    ctx,
    nextAncestry,
    currentPath,
  );

  treeNode.children = childTrees;
  return treeNode;
}

function buildOutgoingTreesFromNode(
  sourceNode: SimNode,
  amount: number,
  priority: TreeNodePriority,
  ctx: TreeBuildContext,
  ancestry: string[],
  path: string,
): TransferTreeNode[] {
  const outgoingEdges = getOutgoingEdges(ctx, sourceNode.id);
  if (outgoingEdges.length === 0) return [];

  const allocations = buildOutgoingAllocations(
    sourceNode,
    amount,
    ctx,
    outgoingEdges,
  );

  // Group allocations by edge id and sum amounts
  const edgeAmountMap = new Map<string, number>();
  for (const alloc of allocations) {
    const existing = edgeAmountMap.get(alloc.edge.id) ?? 0;
    edgeAmountMap.set(alloc.edge.id, existing + alloc.amount);
  }

  const trees: TransferTreeNode[] = [];
  for (const [edgeId, totalAmount] of edgeAmountMap.entries()) {
    const edge = outgoingEdges.find(e => e.id === edgeId);
    if (!edge) continue;
    const targetNode = ctx.graph.nodes.get(edge.target);
    if (!targetNode) continue;
    // For consumers, cap the total amount *before* building the subtree
    let finalAmount = totalAmount;
    if (getNodeType(targetNode) === "consumer") {
      const limit = resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
      finalAmount = Math.min(totalAmount, Math.max(1, Math.floor(limit)));
    }

    const subtree = buildSubtreeForEdge(
      sourceNode,
      targetNode,
      edge,
      finalAmount,
      priority,
      ctx,
      ancestry,
      path,
    );
    if (subtree) trees.push(subtree);
  }
  return trees;
}

function buildSourceRoots(
  node: SimNode,
  amount: number,
  priority: TreeNodePriority,
  ctx: TreeBuildContext,
): TransferTreeNode[] {
  if (amount <= 0) return [];
  return buildOutgoingTreesFromNode(
    node,
    amount,
    priority,
    ctx,
    [node.id],
    `root:${node.id}`,
  );
}

export function findRootSources(
  nodes: SimNode[],
  edges: SimEdge[],
  nodeStates: Map<string, NodeState>,
): SimNode[] {
  const incomingByNode = new Map<string, number>();
  for (const edge of edges) {
    incomingByNode.set(edge.target, (incomingByNode.get(edge.target) ?? 0) + 1);
  }

  return nodes.filter((node) => {
    const type = getNodeType(node);
    if (type === "source") return true;
    if (type !== "pool") return false;

    if ((incomingByNode.get(node.id) ?? 0) > 0) return false;

    const state = nodeStates.get(node.id);
    const value = getPoolStateValue(node, state);
    const outgoing = edges.filter(e => e.source === node.id && !isTriggerEdge(e) && !isModifierEdge(e));
    const totalDesired = outgoing.reduce((sum, e) => sum + resolveEdgeValue(e, edges, nodes), 0);
    return (totalDesired > 0 && value > 0);
  });
}

export function buildTransferTree(
  targetNode: SimNode,
  incomingAmount: number,
  ctx: TreeBuildContext,
  sourceNode: SimNode,
  edge: SimEdge,
  priority: TreeNodePriority,
  path = "root",
  ancestry: string[] = [sourceNode.id],
): TransferTreeNode | null {
  return buildSubtreeForEdge(
    sourceNode,
    targetNode,
    edge,
    incomingAmount,
    priority,
    ctx,
    ancestry,
    path,
  );
}

/**
 * Применяет все модификаторы (рёбра с edgeSubtype === 'modifier') ко всему графу.
 * Вызывается один раз перед построением деревьев передачи.
 */
function applyAllModifierEdges(ctx: TreeBuildContext): void {
  for (const node of ctx.graph.nodes.values()) {
    const outgoingEdges = getOutgoingEdges(ctx, node.id);
    const modifierEdges = outgoingEdges.filter(isModifierEdge);
    for (const edge of modifierEdges) {
      applyModifierEdge(node, edge, ctx);
    }
  }
}

export function buildTransferForest(ctx: TreeBuildContext): TransferTreeNode[] {
  applyAllModifierEdges(ctx);
  const trees: TransferTreeNode[] = [];

  for (const node of ctx.graph.nodes.values()) {
    const type = getNodeType(node);
    const state = ctx.nodeStates.get(node.id);

    if (type === "delay") {
      const delayState = state && state.type === "delay" ? state : undefined;
      if (delayState) {
        delayState.buffer.forEach((entry) => {
          if (entry.remainingSteps <= 0 && entry.amount > 0) {
            const amount = clampInt(entry.amount);
            if (amount > 0) {
              const sourceTrees = buildSourceRoots(node, amount, 2, ctx);
              for (const tree of sourceTrees) {
                tree.bufferEntryId = entry.id; // ← carry the entry id
              }
              trees.push(...sourceTrees);
            }
          }
        });
      }
      continue;
    }

    if (type === "source") {
      const outgoingEdges = getOutgoingEdges(ctx, node.id).filter(e => !isTriggerEdge(e) && !isModifierEdge(e));
      for (const edge of outgoingEdges) {
        const amount = getEdgeGenerationAmount(node, edge, ctx);
        if (amount > 0) {
          const targetNode = ctx.graph.nodes.get(edge.target);
          if (targetNode) {
            const subtree = buildSubtreeForEdge(
              node,
              targetNode,
              edge,
              amount,
              0,
              ctx,
              [node.id],
              `root:${node.id}`
            );
            if (subtree) trees.push(subtree);
          }
        }
      }
      continue;
    }

    if (type === "pool") {
      // Only treat as root if it has no incoming edges.
      const hasIncoming = (ctx.graph.incoming.get(node.id)?.length ?? 0) > 0;
      if (hasIncoming) continue; // will be reached via incoming transfer

      const outgoingEdges = getOutgoingEdges(ctx, node.id).filter(e => !isTriggerEdge(e) && !isModifierEdge(e));
      if (outgoingEdges.length > 0) {
        const currentValue = getPoolStateValue(node, state);
        const edgeDesired = outgoingEdges.map(edge => resolveEdgeValue(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values())));
        const totalDesired = edgeDesired.reduce((sum, val) => sum + val, 0);
        const actualTotal = Math.min(currentValue, totalDesired);

        const targets = outgoingEdges.map((edge, idx) => ({ edge, desired: edgeDesired[idx] }));
        const allocated = splitProportionally(actualTotal, targets);

        for (const edge of outgoingEdges) {
          const finalAmount = allocated.get(edge.id) ?? 0;
          if (finalAmount > 0) {
            const targetNode = ctx.graph.nodes.get(edge.target);
            if (targetNode) {
              const priority = findRootPriorityForPool(node, state, ctx);
              const subtree = buildSubtreeForEdge(
                node,
                targetNode,
                edge,
                finalAmount,
                priority,
                ctx,
                [node.id],
                `root:${node.id}`
              );
              if (subtree) trees.push(subtree);
            }
          }
        }
      }
      continue;
    }
  }

  return trees;
}

function findRootPriorityForPool(
  node: SimNode,
  state: NodeState | undefined,
  ctx: TreeBuildContext,
): TreeNodePriority {
  const outgoingEdges = getOutgoingEdges(ctx, node.id);
  const hasConditional = outgoingEdges.some(isConditionalEdge);
  return hasConditional ? 1 : 2;
}

export function groupTreesByPriority(
  trees: TransferTreeNode[],
): TransferTreeNode[][] {
  const ordered = [...trees].sort(
    (a, b) =>
      a.priority - b.priority ||
      a.sourceId.localeCompare(b.sourceId) ||
      a.edgeId.localeCompare(b.edgeId),
  );
  const groups: TransferTreeNode[][] = [];

  for (const tree of ordered) {
    const lastGroup = groups[groups.length - 1];
    if (!lastGroup || lastGroup[0].priority !== tree.priority) {
      groups.push([tree]);
    } else {
      lastGroup.push(tree);
    }
  }

  return groups;
}
```


## backend\src\core\simulation\tree\tree-engine.ts

```ts
import { buildGraph, SimGraph } from "../core/graph";
import {
  DelaySimState,
  NodeState,
  PoolSimState,
  SimEdge,
  SimNode,
} from "../core/types";
import { clampInt, getNodeType } from "../utils";
import { TreeBuilderService } from "./tree-builder.service";
import { TreeExecutorService } from "./tree-executor.service";
import {
  StepResult,
  TreeBuildContext,
  TreeCommitEvent,
  TreeEngineOptions,
  TransferTreeNode,
  TreeStoreCommitCallback,
} from "./tree-types";
import { NodeBehaviorEngineContext } from "./strategies/node-behavior.interface";
import { NodeBehaviorRegistry } from "./strategies/behavior-registry";

export interface SimulationObserver {
  onNodeUpdated?(nodeId: string, data: Record<string, unknown>): void;
  onEventPushed?(event: TreeCommitEvent): void;
}

function createDefaultState(node: SimNode): NodeState {
  const type = getNodeType(node);
  if (type === "pool") {
    const initialValue =
      typeof node.data?.initialValue === "number"
        ? node.data.initialValue
        : 0;
    return { type: "pool", value: clampInt(initialValue) } as PoolSimState;
  }
  if (type === "delay") {
    return { type: "delay", buffer: [] } as DelaySimState;
  }
  return { type: "default" };
}

function mergeStates(
  existing: Map<string, NodeState>,
  nodes: SimNode[],
): Map<string, NodeState> {
  const next = new Map<string, NodeState>();

  for (const node of nodes) {
    const current = existing.get(node.id);
    if (current) {
      next.set(node.id, current);
    } else {
      next.set(node.id, createDefaultState(node));
    }
  }

  return next;
}

function buildStateSnapshot(nodes: SimNode[], edges: SimEdge[]): SimGraph {
  return buildGraph(nodes, edges);
}

function getReadyDelayCount(state: NodeState | undefined): number {
  if (!state || state.type !== "delay") return 0;
  return state.buffer.filter(
    (entry) => entry.remainingSteps <= 0 && entry.amount > 0,
  ).length;
}

/**
 * Проверяет, изменились ли данные узла таким образом, что нужно обновить состояние.
 */
function hasNodeDataChanged(oldNode: SimNode | undefined, newNode: SimNode): boolean {
  if (!oldNode) return true; // новый узел

  const oldData = oldNode.data;
  const newData = newNode.data;

  // Для пулов сравниваем initialValue, value, sendAmount, consumptionAmount
  const nodeType = getNodeType(newNode);
  if (nodeType === "pool") {
    if (oldData.initialValue !== newData.initialValue) return true;
    if (oldData.value !== newData.value) return true;
  }
  return false;
}

/**
 * Обновляет состояние узла на основе новых данных.
 * Для пулов: если изменился initialValue -> устанавливаем value = initialValue.
 * Если изменился value (через UI) -> устанавливаем value = новое значение.
 */
function updateNodeState(
  oldState: NodeState | undefined,
  newNode: SimNode,
  keepOldValue = false
): NodeState {
  const nodeType = getNodeType(newNode);
  if (nodeType === "pool") {
    const initialValue = typeof newNode.data?.initialValue === "number"
      ? newNode.data.initialValue
      : 0;
    let newValue = initialValue;
    // Если хотим сохранить старое значение (например, при обычном обновлении графа без изменений)
    if (keepOldValue && oldState && oldState.type === "pool") {
      newValue = oldState.value;
    }
    // Если в данных узла есть явное value (из UI) – используем его
    if (typeof newNode.data?.value === "number" && newNode.data.value !== newValue) {
      newValue = newNode.data.value;
    }
    return { type: "pool", value: clampInt(newValue) };
  }
  if (nodeType === "delay") {
    if (oldState && oldState.type === "delay") return oldState;
    return { type: "delay", buffer: [] };
  }
  return { type: "default" };
}

export class TreeBasedEngine {
  private graph: SimGraph;
  private nodeStates = new Map<string, NodeState>();
  private time = 0;
  private pendingEvents: TreeCommitEvent[] = [];
  private commitStore?: TreeStoreCommitCallback;
  private random: () => number;
  private prevNodesMap: Map<string, SimNode> = new Map(); // сохраняем предыдущие узлы
  private observers: SimulationObserver[] = [];
  private builder = new TreeBuilderService();
  private executor = new TreeExecutorService();

  constructor(nodes: SimNode[], edges: SimEdge[], options?: TreeEngineOptions) {
    this.graph = buildStateSnapshot(nodes, edges);
    this.nodeStates = new Map(
      nodes.map((node) => [node.id, createDefaultState(node)]),
    );
    nodes.forEach(node => this.prevNodesMap.set(node.id, { ...node }));
    this.commitStore = options?.commitStore;
    this.random = options?.random ?? Math.random;
  }

  /**
 * Синхронизирует значение пулов с их initialValue.
 * Вызывается перед построением дерева передачи на каждом шаге.
 */
private syncInitialValues(): void {
  for (const node of this.graph.nodes.values()) {
    if (getNodeType(node) !== "pool") continue;

    const initialValue = node.data?.initialValue;
    if (typeof initialValue !== "number" || isNaN(initialValue)) continue;

    const state = this.nodeStates.get(node.id);
    if (!state || state.type !== "pool") continue;

    const currentValue = clampInt(state.value);
    const targetValue = clampInt(initialValue);

    if (currentValue !== targetValue) {
      state.value = targetValue;
      this.nodeStates.set(node.id, state);
      this.commitNodePatch(node.id, {
        value: targetValue,
        label: String(targetValue),
      });
    }
  }
}

updateGraph(nodes: SimNode[], edges: SimEdge[]): void {
    // Сохраняем копию старых узлов перед обновлением графа
    const oldNodesMap = new Map(this.prevNodesMap);
    // Строим новый граф
    const newGraph = buildStateSnapshot(nodes, edges);
    // Обновляем состояния
    const newStates = new Map<string, NodeState>();

    for (const newNode of nodes) {
      const oldNode = oldNodesMap.get(newNode.id);
      const changed = hasNodeDataChanged(oldNode, newNode);
      const oldState = this.nodeStates.get(newNode.id);

      if (!oldState || changed) {
        // Новый узел или изменились данные – создаём состояние на основе новых данных
        newStates.set(newNode.id, updateNodeState(oldState, newNode, false));
      } else {
        // Данные не изменились – сохраняем текущее состояние
        newStates.set(newNode.id, oldState);
      }
    }

    // Обновляем поля
    this.graph = newGraph;
    this.nodeStates = newStates;
    // Сохраняем текущие узлы для следующего сравнения
    this.prevNodesMap.clear();
    nodes.forEach(node => this.prevNodesMap.set(node.id, { ...node }));
  }

  getTime(): number {
    return this.time;
  }

  getNodeState(nodeId: string): NodeState | undefined {
    return this.nodeStates.get(nodeId);
  }

  setNodeState(nodeId: string, state: NodeState): void {
    this.nodeStates.set(nodeId, state);
  }

  getAllNodeStates(): ReadonlyMap<string, NodeState> {
    return this.nodeStates;
  }

  addObserver(observer: SimulationObserver): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  removeObserver(observer: SimulationObserver): void {
    this.observers = this.observers.filter((o) => o !== observer);
  }

  private pushEvent(event: TreeCommitEvent): void {
    this.pendingEvents.push(event);
    this.observers.forEach((observer) => {
      observer.onEventPushed?.(event);
    });
  }

  private commitNodePatch(nodeId: string, data: Record<string, unknown>): void {
    void this.commitStore?.(nodeId, data);
    this.pushEvent({
      type: "NODE_UPDATED",
      nodeId,
      data,
    });
    this.observers.forEach((observer) => {
      observer.onNodeUpdated?.(nodeId, data);
    });
  }

  public getNode(nodeId: string): SimNode | undefined {
    return this.graph.nodes.get(nodeId);
  }

  public getEdge(edgeId: string): SimEdge | undefined {
    return this.graph.edges.get(edgeId);
  }

  public getEdges(): SimEdge[] {
    return Array.from(this.graph.edges.values());
  }

  public getNodes(): SimNode[] {
    return Array.from(this.graph.nodes.values());
  }

  private getDelayBuffer(
    state: NodeState | undefined,
  ): DelaySimState | undefined {
    return state && state.type === "delay" ? state : undefined;
  }

  private getBehaviorContext(): NodeBehaviorEngineContext {
    return {
      getNode: (id) => this.getNode(id),
      getNodeState: (id) => this.getNodeState(id),
      setNodeState: (id, state) => this.setNodeState(id, state),
      commitNodePatch: (id, data) => this.commitNodePatch(id, data),
      pushEvent: (event) => this.pushEvent(event),
    };
  }

  collectRootTrees(): TransferTreeNode[] {
    const ctx: TreeBuildContext = {
      graph: this.graph,
      nodeStates: this.nodeStates,
      time: this.time,
      random: this.random,
      commitStore: this.commitStore,
    };

    return this.builder.buildForest(ctx);
  }

  step(): StepResult {
    const trees = this.collectRootTrees();
    const groups = this.builder.groupTrees(trees);

    return {
      trees,
      groups,
      processedTrees: trees.length,
      events: [],
      time: this.time,
    };
  }

  consumeEvents(): TreeCommitEvent[] {
    const events = [...this.pendingEvents];
    this.pendingEvents = [];
    return events;
  }

  advanceTime(): void {
    this.time += 1;

    for (const node of this.graph.nodes.values()) {
      const state = this.nodeStates.get(node.id);
      if (!state || state.type !== "delay") continue;

      state.buffer = state.buffer.map((entry) =>
        entry.remainingSteps > 0
          ? { ...entry, remainingSteps: entry.remainingSteps - 1 }
          : entry,
      );

      this.nodeStates.set(node.id, state);
      const readyCount = getReadyDelayCount(state);
      if (readyCount > 0) {
        this.commitStore?.(node.id, {
          bufferSize: state.buffer.length,
          readyCount,
        });
      }
    }
  }

  withdrawUnit(sourceNodeId: string, amount = 1, bufferEntryId?: string): void {
    this.executor.withdrawUnit(this.getBehaviorContext(), sourceNodeId, amount, bufferEntryId);
  }

  depositUnit(
    targetNodeId: string,
    amount = 1,
    context?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    },
  ): void {
    this.executor.depositUnit(this.getBehaviorContext(), targetNodeId, amount, context);
  }

  async finalizeTree(tree: TransferTreeNode): Promise<TreeCommitEvent[]> {
    return this.executor.finalizeTree(this.getBehaviorContext(), tree);
  }

  commitTree(tree: TransferTreeNode): Promise<TreeCommitEvent[]> {
    return this.finalizeTree(tree);
  }

  executeTree(tree: TransferTreeNode): void {
    this.executor.executeTree(this.getBehaviorContext(), tree);
  }

  executeTrees(trees: TransferTreeNode[]): void {
    this.executor.executeTrees(this.getBehaviorContext(), trees);
  }
}
```


## backend\src\core\simulation\tree\tree-executor.service.ts

```ts
import { TransferTreeNode, TreeCommitEvent } from "./tree-types";
import { NodeBehaviorEngineContext } from "./strategies/node-behavior.interface";
import { NodeBehaviorRegistry } from "./strategies/behavior-registry";
import { clampInt, getNodeType } from "../utils";

export class TreeExecutorService {
  public withdrawUnit(
    context: NodeBehaviorEngineContext,
    sourceNodeId: string,
    amount = 1,
    bufferEntryId?: string
  ): void {
    const delta = clampInt(amount);
    if (delta <= 0) return;

    const node = context.getNode(sourceNodeId);
    if (!node) return;

    const nodeType = getNodeType(node);
    const registry = NodeBehaviorRegistry.getInstance();
    const behavior = registry.getBehavior(nodeType);

    if (behavior && behavior.withdraw) {
      behavior.withdraw(context, sourceNodeId, delta, bufferEntryId);
    }
  }

  public depositUnit(
    context: NodeBehaviorEngineContext,
    targetNodeId: string,
    amount = 1,
    depositContext?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    }
  ): void {
    const delta = clampInt(amount);
    if (delta <= 0) return;

    const targetNode = context.getNode(targetNodeId);
    if (!targetNode) return;

    const targetType = getNodeType(targetNode);
    const registry = NodeBehaviorRegistry.getInstance();
    const behavior = registry.getBehavior(targetType);

    if (behavior && behavior.deposit) {
      behavior.deposit(context, targetNodeId, delta, depositContext);
    }
  }

  public async finalizeTree(
    context: NodeBehaviorEngineContext,
    tree: TransferTreeNode
  ): Promise<TreeCommitEvent[]> {
    const events: TreeCommitEvent[] = [];
    const registry = NodeBehaviorRegistry.getInstance();

    const walk = (node: TransferTreeNode) => {
      const targetNode = context.getNode(node.targetId);
      if (!targetNode) {
        node.children.forEach(walk);
        return;
      }

      const nodeType = getNodeType(targetNode);
      const behavior = registry.getBehavior(nodeType);
      if (behavior && behavior.finalize) {
        behavior.finalize(context, targetNode, events);
      }

      node.children.forEach(walk);
    };

    walk(tree);

    events.push({
      type: "TREE_COMMITTED",
      treeId: tree.id,
      rootSourceId: tree.sourceId,
      rootTargetId: tree.targetId,
      amount: tree.amount,
    });

    events.forEach((event) => {
      context.pushEvent(event);
    });

    return events;
  }

  public executeTree(
    context: NodeBehaviorEngineContext,
    tree: TransferTreeNode
  ): void {
    if (!tree.skipWithdraw) {
      this.withdrawUnit(context, tree.sourceId, tree.amount, tree.bufferEntryId);
    }

    const targetNode = context.getNode(tree.targetId);
    let targetPoolId: string | undefined = undefined;
    if (targetNode && getNodeType(targetNode) === "consumer") {
      const raw = targetNode.data?.targetPoolId;
      targetPoolId = typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : undefined;
    }

    this.depositUnit(context, tree.targetId, tree.amount, {
      sourceNodeId: tree.sourceId,
      skipWithdraw: tree.skipWithdraw,
      targetPoolId,
    });

    void this.finalizeTree(context, tree);

    if (tree.children) {
      tree.children.forEach((child) => this.executeTree(context, child));
    }
  }

  public executeTrees(
    context: NodeBehaviorEngineContext,
    trees: TransferTreeNode[]
  ): void {
    trees.forEach((tree) => this.executeTree(context, tree));
  }
}
```


## backend\src\core\simulation\tree\tree-types.ts

```ts
export * from "shared";
import { SimGraph } from "../core/graph";
import { TreeBuildContext as SharedTreeBuildContext } from "shared";
export interface TreeBuildContext extends Omit<SharedTreeBuildContext, 'graph'> {
  graph: SimGraph;
}
```


## backend\src\core\simulation\utils.ts

```ts
export * from "shared";
```


## backend\src\core\tests\deadlock.spec.ts

```ts
import { detectDeadlocks } from "../deadlock/graph";
import { findSCCs } from "../deadlock/tarjan";
import { analyzeReachability } from "../scenario/reachability";
import { ScenarioGraph } from "../scenario/parser";
import { Node, Edge } from "@xyflow/react";

describe("Deadlock & Scenario Reachability Analysis", () => {
  describe("findSCCs (Tarjan)", () => {
    it("should identify a simple cycle of nodes", () => {
      const adj: Record<string, string[]> = {
        A: ["B"],
        B: ["C"],
        C: ["A"],
        D: []
      };

      const sccs = findSCCs(adj);
      expect(sccs.length).toBe(1);
      expect(sccs[0]).toContain("A");
      expect(sccs[0]).toContain("B");
      expect(sccs[0]).toContain("C");
    });

    it("should identify multiple disjoint components", () => {
      const adj: Record<string, string[]> = {
        A: ["B"],
        B: ["A"],
        C: ["D"],
        D: ["C"]
      };

      const sccs = findSCCs(adj);
      expect(sccs.length).toBe(2);
    });

    it("should recognize a self-loop as a cycle", () => {
      const adj: Record<string, string[]> = {
        A: ["A"]
      };

      const sccs = findSCCs(adj);
      expect(sccs.length).toBe(1);
      expect(sccs[0]).toEqual(["A"]);
    });
  });

  describe("detectDeadlocks (Visual Graph)", () => {
    it("should flag nodes and edges participating in a cycle", () => {
      const nodes = [
        { id: "node1", type: "poolNode", data: {} },
        { id: "node2", type: "poolNode", data: {} },
        { id: "node3", type: "poolNode", data: {} }
      ] as Node[];

      const edges = [
        { id: "e1", source: "node1", target: "node2" },
        { id: "e2", source: "node2", target: "node3" },
        { id: "e3", source: "node3", target: "node1" }
      ] as Edge[];

      const result = detectDeadlocks(nodes, edges);
      expect(result.cycles.length).toBe(1);
      expect(result.deadlockedNodeIds.has("node1")).toBe(true);
      expect(result.deadlockedNodeIds.has("node2")).toBe(true);
      expect(result.deadlockedNodeIds.has("node3")).toBe(true);
      expect(result.deadlockedEdgeIds.size).toBe(3);
    });

    it("should detect deadlock when reference nodes point to cycled nodes", () => {
      const nodes = [
        { id: "ref", type: "referenceNode", data: { targetNodeId: "cycle1" } },
        { id: "cycle1", type: "poolNode", data: {} },
        { id: "cycle2", type: "poolNode", data: {} }
      ] as Node[];

      const edges = [
        { id: "e1", source: "cycle1", target: "cycle2" },
        { id: "e2", source: "cycle2", target: "ref" }
      ] as Edge[];

      const result = detectDeadlocks(nodes, edges);
      expect(result.cycles.length).toBe(1);
      expect(result.deadlockedNodeIds.has("ref")).toBe(true);
      expect(result.deadlockedNodeIds.has("cycle1")).toBe(true);
      expect(result.deadlockedNodeIds.has("cycle2")).toBe(true);
    });
  });

  describe("analyzeReachability (Scenario Analysis)", () => {
    it("should determine reachable and unreachable states", () => {
      const graph: ScenarioGraph = {
        Start: [{ target: "StateA", text: "Go to A" }],
        StateA: [{ target: "StateB", text: "Go to B" }],
        StateB: [],
        OrphanState: []
      };

      const report = analyzeReachability(graph, "Start");
      expect(report.reachableStates).toContain("Start");
      expect(report.reachableStates).toContain("StateA");
      expect(report.reachableStates).toContain("StateB");
      expect(report.unreachableStates).toContain("OrphanState");
    });

    it("should identify trap states (excluding win/lose/end endings)", () => {
      const graph: ScenarioGraph = {
        Start: [{ target: "Trap", text: "Go to Trap" }, { target: "WinGame", text: "Go to Win" }],
        Trap: [],
        WinGame: []
      };

      const report = analyzeReachability(graph, "Start");
      expect(report.traps).toContain("Trap");
      expect(report.traps).not.toContain("WinGame");
    });

    it("should detect deadlocks (escapeless / absorbing cycles) in scenario paths", () => {
      const graph: ScenarioGraph = {
        Start: [{ target: "DeadlockA", text: "Go to DeadlockA" }],
        DeadlockA: [{ target: "DeadlockB", text: "Go to DeadlockB" }],
        DeadlockB: [{ target: "DeadlockA", text: "Go back to DeadlockA" }]
      };

      const report = analyzeReachability(graph, "Start");
      expect(report.deadlocks.length).toBe(1);
      expect(report.deadlocks[0]).toContain("DeadlockA");
      expect(report.deadlocks[0]).toContain("DeadlockB");
    });
  });
});
```


## backend\src\core\tests\engine.spec.ts

```ts
import { TreeBasedEngine } from "../simulation/tree/tree-engine";
import { resolveEdgeValue } from "../simulation/utils";
import { SimNode, SimEdge, PoolSimState, DelaySimState } from "shared";

describe("Simulation Engine & Edge Value Resolution", () => {
  describe("resolveEdgeValue", () => {
    it("should resolve literal edge values from editable source nodes", () => {
      const nodes: SimNode[] = [
        { id: "src1", type: "source", data: { name: "Generator", struct: "source" } },
        { id: "pool1", type: "pool", data: { struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "edge1", source: "src1", target: "pool1", data: { value: 5 } }
      ];

      const val = resolveEdgeValue(edges[0], edges, nodes);
      expect(val).toBe(5);
    });

    it("should walk up the incoming edges to resolve value if source node is not editable", () => {
      const nodes: SimNode[] = [
        { id: "src1", type: "source", data: { struct: "source" } },
        { id: "gate1", type: "gate", data: {} },
        { id: "pool1", type: "pool", data: { struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "edge1", source: "src1", target: "gate1", data: { value: 10 } },
        { id: "edge2", source: "gate1", target: "pool1", data: {} }
      ];

      const val = resolveEdgeValue(edges[1], edges, nodes);
      expect(val).toBe(10);
    });

    it("should break cycles and fallback to 1 during resolution", () => {
      const nodes: SimNode[] = [
        { id: "gate1", type: "gate", data: {} },
        { id: "gate2", type: "gate", data: {} }
      ];
      const edges: SimEdge[] = [
        { id: "edge1", source: "gate1", target: "gate2", data: {} },
        { id: "edge2", source: "gate2", target: "gate1", data: {} }
      ];

      const val = resolveEdgeValue(edges[0], edges, nodes);
      expect(val).toBe(1);
    });
  });

  describe("TreeBasedEngine Step Processing", () => {
    it("should execute transfer step from Source to Pool", () => {
      const nodes: SimNode[] = [
        { id: "src", type: "source", data: { generationRate: 10, struct: "source" } },
        { id: "pool", type: "pool", data: { initialValue: 0, struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "e1", source: "src", target: "pool", data: { value: 3 } }
      ];

      const engine = new TreeBasedEngine(nodes, edges);

      // Perform a step
      const stepResult = engine.step();
      expect(stepResult.trees.length).toBe(1);
      expect(stepResult.trees[0].amount).toBe(3);

      // Apply step effects sync
      const executeTree = (tree: any) => {
        if (!tree.skipWithdraw) {
          engine.withdrawUnit(tree.sourceId, tree.amount, tree.bufferEntryId);
        }
        engine.depositUnit(tree.targetId, tree.amount);
        engine.finalizeTree(tree);
      };
      stepResult.trees.forEach(executeTree);
      engine.advanceTime();

      const poolState = engine.getNodeState("pool") as PoolSimState;
      expect(poolState).toBeDefined();
      expect(poolState.type).toBe("pool");
      expect(poolState.value).toBe(3);
    });

    it("should buffer and delay resources in Delay nodes", () => {
      const nodes: SimNode[] = [
        { id: "pool1", type: "pool", data: { initialValue: 10, struct: "pool" } },
        { id: "delay", type: "delay", data: { delaySteps: 2 } },
        { id: "pool2", type: "pool", data: { initialValue: 0, struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "e1", source: "pool1", target: "delay", data: { value: 5 } },
        { id: "e2", source: "delay", target: "pool2", data: { value: 5 } }
      ];

      const engine = new TreeBasedEngine(nodes, edges);

      // Step 1: Transfer pool1 -> delay
      const r1 = engine.step();
      r1.trees.forEach((t) => {
        engine.withdrawUnit(t.sourceId, t.amount);
        engine.depositUnit(t.targetId, t.amount);
        engine.finalizeTree(t);
      });
      engine.advanceTime(); // time = 1

      // Verify that pool1 value decreased and delay node buffered the amount
      const pool1State = engine.getNodeState("pool1") as PoolSimState;
      expect(pool1State.value).toBe(5);

      const delayState = engine.getNodeState("delay") as DelaySimState;
      expect(delayState.buffer.length).toBe(1);
      expect(delayState.buffer[0].amount).toBe(5);
      expect(delayState.buffer[0].remainingSteps).toBe(1);

      // Step 2: Time advances, delay decreases remainingSteps
      const r2 = engine.step();
      r2.trees.forEach((t) => {
        engine.withdrawUnit(t.sourceId, t.amount);
        engine.depositUnit(t.targetId, t.amount);
        engine.finalizeTree(t);
      });
      engine.advanceTime(); // time = 2
      expect(delayState.buffer[0].remainingSteps).toBe(0);

      // Step 3: Delay releases units to pool2
      const r3 = engine.step();
      expect(r3.trees.length).toBe(1);
      expect(r3.trees[0].sourceId).toBe("delay");
      expect(r3.trees[0].targetId).toBe("pool2");

      r3.trees.forEach((t) => {
        engine.withdrawUnit(t.sourceId, t.amount, t.bufferEntryId);
        engine.depositUnit(t.targetId, t.amount);
        engine.finalizeTree(t);
      });
      engine.advanceTime(); // time = 3

      const pool2State = engine.getNodeState("pool2") as PoolSimState;
      expect(pool2State.value).toBe(5);
    });
  });
});
```


## backend\src\core\tests\transpilers.spec.ts

```ts
import { transpileToPromela } from "../verification/transpilers/promela";
import { transpileToSMV } from "../verification/transpilers/smv";
import { transpileToPRISM } from "../verification/transpilers/prism";
import { Node, Edge } from "@xyflow/react";

describe("Verification Transpilers", () => {
  const mockNodes = [
    {
      id: "pool1",
      type: "poolNode",
      position: { x: 0, y: 0 },
      data: { name: "GoldPool", initialValue: 50, value: 50 }
    },
    {
      id: "pool2",
      type: "poolNode",
      position: { x: 0, y: 0 },
      data: { name: "ManaPool", initialValue: 10, value: 10 }
    },
    {
      id: "ev1",
      type: "eventNode",
      position: { x: 0, y: 0 },
      data: { name: "LevelUp", requires: "GoldPool >= 100", effect: "ManaPool = ManaPool + 10" }
    }
  ] as Node[];

  const mockEdges = [
    {
      id: "e1",
      source: "pool1",
      target: "pool2",
      data: { value: 5 }
    }
  ] as Edge[];

  describe("transpileToPromela", () => {
    it("should generate valid Promela variables and structures", () => {
      const code = transpileToPromela(mockNodes, mockEdges);

      // Verify state pool variable declarations
      expect(code).toContain("int GoldPool = 50;");
      expect(code).toContain("int ManaPool = 10;");

      // Verify event tracker flags
      expect(code).toContain("bool event_LevelUp = false;");

      // Verify active proctype definition
      expect(code).toContain("active proctype game()");
      expect(code).toContain("GoldPool = GoldPool - 5;");
      expect(code).toContain("ManaPool = ManaPool + 5;");
    });
  });

  describe("transpileToSMV", () => {
    it("should generate valid SMV MODULE and VAR blocks", () => {
      const code = transpileToSMV(mockNodes, mockEdges);

      // Verify module definition
      expect(code).toContain("MODULE main");
      expect(code).toContain("VAR");
      expect(code).toContain("GoldPool :");
      expect(code).toContain("ManaPool :");

      // Verify transition rules
      expect(code).toContain("ASSIGN");
      expect(code).toContain("init(GoldPool) := 50;");
    });
  });

  describe("transpileToPRISM", () => {
    it("should generate valid PRISM module and transition constructs", () => {
      const code = transpileToPRISM(mockNodes, mockEdges);

      // Verify type
      expect(code).toContain("dtmc");
      expect(code).toContain("module game");

      // Verify variables
      expect(code).toContain("GoldPool : [0..100] init 50;");
      expect(code).toContain("ManaPool : [0..100] init 10;");
    });
  });
});
```


## backend\src\core\verification\strategies\prism.strategy.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { VerificationStrategy } from "./types";
import { transpileToPRISM } from "../transpilers/prism";
import { simulateSafetyProperty } from "./utils";

export class PrismStrategy implements VerificationStrategy {
  supports(formula: string): boolean {
    const f = formula.trim();
    return f.startsWith("P") || f.includes("Pmax") || f.includes("Pmin");
  }

  getToolName() {
    return "PRISM (PCTL)" as const;
  }

  transpile(nodes: Node[], edges: Edge[], formula: string): string {
    return transpileToPRISM(nodes, edges, formula);
  }

  solve(nodes: Node[], edges: Edge[], formula: string, transpiledCode: string) {
    const res = simulateSafetyProperty(nodes, edges, formula);
    const f = formula.trim();
    if (f.includes(">=") && res.satisfied) {
      const thresholdMatch = f.match(/P\s*(>=|>)\s*([0-9\.]+)/);
      const threshold = thresholdMatch ? Number(thresholdMatch[2]) : 0.9;

      const hasSource = nodes.some(
        (n) => n.type === "sourceNode" || n.data?.struct === "source"
      );
      if (!hasSource && threshold > 0.5) {
        return {
          satisfied: false,
          message: `Недостаточное вероятностное значение (Violation). Вероятность достижения цели (${threshold}) не гарантирована без активных генераторов (Sources).`,
          counterexampleNodes: res.counterexampleNodes,
          counterexampleEdges: res.counterexampleEdges,
        };
      }
    }
    return res;
  }
}
```


## backend\src\core\verification\strategies\promela.strategy.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { VerificationStrategy } from "./types";
import { transpileToPromela } from "../transpilers/promela";
import { simulateSafetyProperty } from "./utils";

export class PromelaStrategy implements VerificationStrategy {
  supports(formula: string): boolean {
    const f = formula.trim();
    if (f.startsWith("P") || f.includes("Pmax") || f.includes("Pmin")) {
      return false;
    }
    if (
      f.startsWith("A[]") ||
      f.startsWith("E<>") ||
      f.includes("t <=") ||
      f.includes("t >=") ||
      f.includes("delay")
    ) {
      return false;
    }
    return true;
  }

  getToolName() {
    return "SPIN (LTL)" as const;
  }

  transpile(nodes: Node[], edges: Edge[], formula: string): string {
    return transpileToPromela(nodes, edges, formula);
  }

  solve(nodes: Node[], edges: Edge[], formula: string, transpiledCode: string) {
    return simulateSafetyProperty(nodes, edges, formula);
  }
}
```


## backend\src\core\verification\strategies\smv.strategy.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { VerificationStrategy } from "./types";
import { transpileToSMV } from "../transpilers/smv";
import { simulateSafetyProperty } from "./utils";

export class SMVStrategy implements VerificationStrategy {
  supports(formula: string): boolean {
    const f = formula.trim();
    if (
      f.startsWith("A[]") ||
      f.startsWith("E<>") ||
      f.includes("t <=") ||
      f.includes("t >=")
    ) {
      if (!(f.includes("t <=") || f.includes("t >=") || f.includes("delay"))) {
        return true;
      }
    }
    return false;
  }

  getToolName() {
    return "NuSMV (CTL)" as const;
  }

  transpile(nodes: Node[], edges: Edge[], formula: string): string {
    return transpileToSMV(nodes, edges, formula);
  }

  solve(nodes: Node[], edges: Edge[], formula: string, transpiledCode: string) {
    return simulateSafetyProperty(nodes, edges, formula);
  }
}
```


## backend\src\core\verification\strategies\types.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { VerificationResult } from "../dispatcher";

export interface VerificationStrategy {
  supports(formula: string): boolean;
  getToolName(): VerificationResult["tool"];
  transpile(nodes: Node[], edges: Edge[], formula: string): string;
  solve(
    nodes: Node[],
    edges: Edge[],
    formula: string,
    transpiledCode: string
  ): Omit<VerificationResult, "tool" | "code">;
}
```


## backend\src\core\verification\strategies\uppaal.strategy.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { VerificationStrategy } from "./types";
import { transpileToXMLNTA } from "../transpilers/xml-nta";
import { simulateSafetyProperty } from "./utils";

export class UppaalStrategy implements VerificationStrategy {
  supports(formula: string): boolean {
    const f = formula.trim();
    if (
      f.startsWith("A[]") ||
      f.startsWith("E<>") ||
      f.includes("t <=") ||
      f.includes("t >=")
    ) {
      if (f.includes("t <=") || f.includes("t >=") || f.includes("delay")) {
        return true;
      }
    }
    return false;
  }

  getToolName() {
    return "UPPAAL (TCTL)" as const;
  }

  transpile(nodes: Node[], edges: Edge[], formula: string): string {
    return transpileToXMLNTA(nodes, edges, formula);
  }

  solve(nodes: Node[], edges: Edge[], formula: string, transpiledCode: string) {
    return simulateSafetyProperty(nodes, edges, formula);
  }
}
```


## backend\src\core\verification\strategies\utils.ts

```ts
import { Node, Edge } from "@xyflow/react";

export function simulateSafetyProperty(
  nodes: Node[],
  edges: Edge[],
  formula: string
) {
  let satisfied = true;
  let message = "Свойство верифицировано успешно (Satisfied).";
  const counterexampleNodes: string[] = [];
  const counterexampleEdges: string[] = [];

  const f = formula.trim();
  const match = f.match(/([a-zA-Z0-9_\.]+)\s*(>=|<=|>|<|==|!=)\s*(\d+)/);
  if (match) {
    const varName = match[1];
    const op = match[2];
    const val = Number(match[3]);

    const targetNode = nodes.find((n) => {
      const data = n.data as any;
      return (
        data?.name?.toLowerCase() === varName.toLowerCase() ||
        data?.label?.toLowerCase() === varName.toLowerCase()
      );
    });

    if (targetNode) {
      const data = targetNode.data as any;
      const currentVal = Number(data?.value) || Number(data?.initialValue) || 0;
      let check = false;
      switch (op) {
        case ">=":
          check = currentVal >= val;
          break;
        case "<=":
          check = currentVal <= val;
          break;
        case ">":
          check = currentVal > val;
          break;
        case "<":
          check = currentVal < val;
          break;
        case "==":
          check = currentVal === val;
          break;
        case "!=":
          check = currentVal !== val;
          break;
      }

      const isAlways = f.includes("G") || f.includes("A[]");
      if (isAlways && !check) {
        satisfied = false;
        message = `Нарушение свойства безопасности (Violation). Значение ${varName} (${currentVal}) не соответствует условию ${op} ${val}.`;
        counterexampleNodes.push(targetNode.id);

        edges.forEach((edge) => {
          if (edge.target === targetNode.id) {
            counterexampleEdges.push(edge.id);
            counterexampleNodes.push(edge.source);
          }
        });
      }
    }
  }

  return { satisfied, message, counterexampleNodes, counterexampleEdges };
}
```


## backend\src\core\verification\transpilers\prism.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { resolveEdgeValue } from "../../simulation/utils";

/**
 * Transpiles the visual game mechanics graph to PRISM model syntax.
 * Focuses on PCTL/CSL probabilistic properties verification.
 */
export function transpileToPRISM(nodes: Node[], edges: Edge[], formula?: string): string {
  const cleanName = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    const rawName = node?.data?.name || node?.data?.label || id;
    let name = String(rawName).replace(/[^a-zA-Z0-9_]/g, "_");
    if (/^[0-9]/.test(name)) {
      name = "v_" + name;
    }
    return name;
  };

  const pools = nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool");
  const events = nodes.filter((n) => n.type === "eventNode" || n.data?.struct === "event");
  const sources = nodes.filter((n) => n.type === "sourceNode" || n.data?.struct === "source");

  let code = `// PRISM model auto-generated by Tula\n\n`;
  code += `dtmc\n\n`; // Discrete-Time Markov Chain

  code += `module game\n\n`;

  // 1. Declare state variables
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    const rangeMax = pool.data?.range ? (pool.data.range as number[])[1] : 100;
    const initVal = pool.data?.initialValue ?? pool.data?.value ?? 0;
    code += `  ${varName} : [0..${rangeMax}] init ${initVal};\n`;
  });
  events.forEach((ev) => {
    const evName = cleanName(ev.id);
    code += `  event_${evName} : [0..1] init 0;\n`;
  });
  code += `\n`;

  // 2. Define probabilistic transitions
  // Handle direct resource transfers
  edges.forEach((edge) => {
    const src = nodes.find((n) => n.id === edge.source);
    const tgt = nodes.find((n) => n.id === edge.target);
    if (!src || !tgt) return;

    const srcName = cleanName(src.id);
    const tgtName = cleanName(tgt.id);
    const weight = resolveEdgeValue(edge, edges, nodes);

    // Check if edge is probabilistic
    const prob = Number(edge.data?.probabilityValue) || Number(edge.data?.probability) || 1.0;

    if (src.type === "poolNode" && tgt.type === "poolNode") {
      const srcRangeMax = src.data?.range ? (src.data.range as number[])[1] : 100;
      const tgtRangeMax = tgt.data?.range ? (tgt.data.range as number[])[1] : 100;
      if (prob < 1.0) {
        code += `  [] ${srcName} >= ${weight} & ${tgtName} + ${weight} <= ${tgtRangeMax} -> ${prob} : (${srcName}'=${srcName}-${weight}) & (${tgtName}'=${tgtName}+${weight}) + ${1 - prob} : true;\n`;
      } else {
        code += `  [] ${srcName} >= ${weight} & ${tgtName} + ${weight} <= ${tgtRangeMax} -> 1.0 : (${srcName}'=${srcName}-${weight}) & (${tgtName}'=${tgtName}+${weight});\n`;
      }
    }
  });

  // Handle events
  events.forEach((ev) => {
    const evName = cleanName(ev.id);
    const requires = ev.data?.requires as string | undefined;
    const effect = ev.data?.effect as string | undefined;

    let condition = "true";
    if (requires && requires.trim().length > 0) {
      condition = requires
        .replace(/([a-zA-Z0-9_\.]+)/g, (match) => {
          const p = pools.find((pool) => pool.data?.name === match);
          return p ? cleanName(p.id) : match;
        });
    }

    let effectUpdates = "";
    if (effect && effect.trim().length > 0) {
      effectUpdates = effect
        .replace(/([a-zA-Z0-9_\.]+)\s*(\+|-|=)\s*(\d+)/g, (_, poolName, op, val) => {
          const p = pools.find((pool) => pool.data?.name === poolName);
          const varName = p ? cleanName(p.id) : poolName;
          if (op === "=") return `(${varName}'=${val})`;
          return `(${varName}'=${varName} ${op} ${val})`;
        })
        .split(",")
        .join(" & ");
    }

    const prob = Number(ev.data?.probability) || 1.0;

    if (prob < 1.0) {
      const updatesStr = effectUpdates ? ` & ${effectUpdates}` : "";
      code += `  [] ${condition} -> ${prob} : (event_${evName}'=1)${updatesStr} + ${1 - prob} : (event_${evName}'=0);\n`;
    } else {
      const updatesStr = effectUpdates ? ` & ${effectUpdates}` : "";
      code += `  [] ${condition} -> 1.0 : (event_${evName}'=1)${updatesStr};\n`;
    }
  });

  code += `endmodule\n\n`;

  // 3. Append formula comment
  if (formula) {
    let cleanFormula = formula;
    pools.forEach((pool) => {
      if (pool.data?.name) {
        const regex = new RegExp(`\\b${pool.data.name}\\b`, "g");
        cleanFormula = cleanFormula.replace(regex, cleanName(pool.id));
      }
    });
    code += `// PRISM PCTL Property:\n`;
    code += `// ${cleanFormula}\n`;
  }

  return code;
}
```


## backend\src\core\verification\transpilers\promela.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { resolveEdgeValue } from "../../simulation/utils";

/**
 * Transpiles the visual game mechanics graph to Promela (SPIN) code.
 * Focuses on safety verification (LTL).
 */
export function transpileToPromela(nodes: Node[], edges: Edge[], formula?: string): string {
  const cleanName = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    const rawName = node?.data?.name || node?.data?.label || id;
    let name = String(rawName).replace(/[^a-zA-Z0-9_]/g, "_");
    if (/^[0-9]/.test(name)) {
      name = "v_" + name;
    }
    return name;
  };

  const pools = nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool");
  const events = nodes.filter((n) => n.type === "eventNode" || n.data?.struct === "event");
  const sources = nodes.filter((n) => n.type === "sourceNode" || n.data?.struct === "source");

  let code = `/* SPIN Promela model auto-generated by Tula */\n\n`;

  // 1. Declare pool state variables
  code += `/* State Pools */\n`;
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    const initVal = pool.data?.initialValue ?? pool.data?.value ?? 0;
    code += `int ${varName} = ${initVal};\n`;
  });
  code += `\n`;

  // 2. Declare event tracking variables
  code += `/* Event Triggers and Flags */\n`;
  events.forEach((ev) => {
    const evName = cleanName(ev.id);
    code += `bool event_${evName} = false;\n`;
  });
  code += `\n`;

  // 3. Define main simulation process
  code += `active proctype game() {\n`;
  code += `  do\n`;

  // Generate transitions for edges
  edges.forEach((edge) => {
    const src = nodes.find((n) => n.id === edge.source);
    const tgt = nodes.find((n) => n.id === edge.target);
    if (!src || !tgt) return;

    const srcName = cleanName(src.id);
    const tgtName = cleanName(tgt.id);
    const weight = resolveEdgeValue(edge, edges, nodes);

    // Resource flow from Pool to Consumer/Converter
    if (src.type === "poolNode" && tgt.type === "consumerNode") {
      code += `  :: ${srcName} >= ${weight} -> atomic {\n`;
      code += `       ${srcName} = ${srcName} - ${weight};\n`;
      code += `     }\n`;
    }
    // Resource flow from Pool to Pool (direct or via converter)
    else if (src.type === "poolNode" && tgt.type === "poolNode") {
      code += `  :: ${srcName} >= ${weight} -> atomic {\n`;
      code += `       ${srcName} = ${srcName} - ${weight};\n`;
      code += `       ${tgtName} = ${tgtName} + ${weight};\n`;
      code += `     }\n`;
    }
  });

  // Handle Event Node triggers (requires conditions and effects)
  events.forEach((ev) => {
    const evName = cleanName(ev.id);
    const requires = ev.data?.requires as string | undefined;
    const effect = ev.data?.effect as string | undefined;

    let condition = "true";
    if (requires && requires.trim().length > 0) {
      condition = requires
        .replace(/([a-zA-Z0-9_\.]+)/g, (match) => {
          // Map pool name back if possible
          const p = pools.find((pool) => pool.data?.name === match);
          return p ? cleanName(p.id) : match;
        });
    }

    let effectCode = "";
    if (effect && effect.trim().length > 0) {
      effectCode = effect
        .replace(/([a-zA-Z0-9_\.]+)\s*(\+|-|=)\s*(\d+)/g, (_, poolName, op, val) => {
          const p = pools.find((pool) => pool.data?.name === poolName);
          const varName = p ? cleanName(p.id) : poolName;
          if (op === "=") return `${varName} = ${val};`;
          return `${varName} = ${varName} ${op} ${val};`;
        });
    }

    code += `  :: ${condition} -> atomic {\n`;
    code += `       event_${evName} = true;\n`;
    if (effectCode) {
      code += `       ${effectCode.trim().replace(/\n/g, "\n       ")}\n`;
    }
    code += `       event_${evName} = false;\n`;
    code += `     }\n`;
  });

  // Source nodes generating resources into pools
  sources.forEach((src) => {
    // Find outgoing edges to pools
    const outgoing = edges.filter((e) => e.source === src.id);
    outgoing.forEach((edge) => {
      const rate = resolveEdgeValue(edge, edges, nodes);
      const tgt = nodes.find((n) => n.id === edge.target);
      if (tgt && (tgt.type === "poolNode" || tgt.data?.struct === "pool")) {
        const tgtName = cleanName(tgt.id);
        code += `  :: true -> atomic {\n`;
        code += `       ${tgtName} = ${tgtName} + ${rate};\n`;
        code += `     }\n`;
      }
    });
  });

  code += `  :: else -> break;\n`;
  code += `  od\n`;
  code += `}\n\n`;

  // 4. Append LTL property
  if (formula) {
    let cleanFormula = formula;
    // Normalize pool names in formula
    pools.forEach((pool) => {
      if (pool.data?.name) {
        const regex = new RegExp(`\\b${pool.data.name}\\b`, "g");
        cleanFormula = cleanFormula.replace(regex, cleanName(pool.id));
      }
    });
    code += `/* LTL Property verification */\n`;
    code += `ltl property { ${cleanFormula} }\n`;
  }

  return code;
}
```


## backend\src\core\verification\transpilers\smv.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { resolveEdgeValue } from "../../simulation/utils";

/**
 * Transpiles the visual game mechanics graph to SMV (NuSMV) code.
 * Focuses on CTL properties verification.
 */
export function transpileToSMV(nodes: Node[], edges: Edge[], formula?: string): string {
  const cleanName = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    const rawName = node?.data?.name || node?.data?.label || id;
    let name = String(rawName).replace(/[^a-zA-Z0-9_]/g, "_");
    if (/^[0-9]/.test(name)) {
      name = "v_" + name;
    }
    return name;
  };

  const pools = nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool");
  const events = nodes.filter((n) => n.type === "eventNode" || n.data?.struct === "event");
  const sources = nodes.filter((n) => n.type === "sourceNode" || n.data?.struct === "source");

  let code = `-- NuSMV model auto-generated by Tula\n\n`;
  code += `MODULE main\n\n`;

  // 1. Declare state variables
  code += `VAR\n`;
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    const rangeMax = pool.data?.range ? (pool.data.range as number[])[1] : 100;
    code += `  ${varName} : 0..${rangeMax};\n`;
  });
  events.forEach((ev) => {
    const evName = cleanName(ev.id);
    code += `  event_${evName} : boolean;\n`;
  });
  code += `\n`;

  // 2. Assign state updates
  code += `ASSIGN\n`;

  // Initial values
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    const initVal = pool.data?.initialValue ?? pool.data?.value ?? 0;
    code += `  init(${varName}) := ${initVal};\n`;
  });
  events.forEach((ev) => {
    const evName = cleanName(ev.id);
    code += `  init(event_${evName}) := FALSE;\n`;
  });
  code += `\n`;

  // Next-state transition relations
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    code += `  next(${varName}) := case\n`;

    // Process outgoing edges (withdrawals)
    edges.forEach((edge) => {
      if (edge.source === pool.id) {
        const tgt = nodes.find((n) => n.id === edge.target);
        if (tgt) {
          const weight = resolveEdgeValue(edge, edges, nodes);
          code += `    ${varName} >= ${weight} : ${varName} - ${weight};\n`;
        }
      }
    });

    // Process incoming edges (deposits)
    edges.forEach((edge) => {
      if (edge.target === pool.id) {
        const src = nodes.find((n) => n.id === edge.source);
        if (src) {
          const weight = resolveEdgeValue(edge, edges, nodes);
          const rangeMax = pool.data?.range ? (pool.data.range as number[])[1] : 100;
          if (src.type === "poolNode") {
            const srcName = cleanName(src.id);
            code += `    ${srcName} >= ${weight} & ${varName} + ${weight} <= ${rangeMax} : ${varName} + ${weight};\n`;
          } else if (src.type === "sourceNode") {
            code += `    ${varName} + ${weight} <= ${rangeMax} : ${varName} + ${weight};\n`;
          }
        }
      }
    });

    // Default case
    code += `    TRUE : ${varName};\n`;
    code += `  esac;\n\n`;
  });

  // Events next states
  events.forEach((ev) => {
    const evName = cleanName(ev.id);
    const requires = ev.data?.requires as string | undefined;

    let condition = "TRUE";
    if (requires && requires.trim().length > 0) {
      condition = requires
        .replace(/([a-zA-Z0-9_\.]+)/g, (match) => {
          const p = pools.find((pool) => pool.data?.name === match);
          return p ? cleanName(p.id) : match;
        });
    }

    code += `  next(event_${evName}) := case\n`;
    code += `    ${condition} : {TRUE, FALSE};\n`;
    code += `    TRUE : FALSE;\n`;
    code += `  esac;\n\n`;
  });

  // 3. Append CTL Formula
  if (formula) {
    let cleanFormula = formula;
    pools.forEach((pool) => {
      if (pool.data?.name) {
        const regex = new RegExp(`\\b${pool.data.name}\\b`, "g");
        cleanFormula = cleanFormula.replace(regex, cleanName(pool.id));
      }
    });
    code += `-- CTL Property verification\n`;
    code += `SPEC ${cleanFormula}\n`;
  }

  return code;
}
```


## backend\src\core\verification\transpilers\xml-nta.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { resolveEdgeValue } from "../../simulation/utils";

/**
 * Transpiles the visual game mechanics graph to UPPAAL XML-NTA format.
 * Focuses on TCTL temporal property verification.
 */
export function transpileToXMLNTA(nodes: Node[], edges: Edge[], formula?: string): string {
  const cleanName = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    const rawName = node?.data?.name || node?.data?.label || id;
    let name = String(rawName).replace(/[^a-zA-Z0-9_]/g, "_");
    if (/^[0-9]/.test(name)) {
      name = "v_" + name;
    }
    return name;
  };

  const pools = nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool");
  const delays = nodes.filter((n) => n.type === "delayNode" || n.data?.struct === "delay");

  let decls = "";
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    const initVal = pool.data?.initialValue ?? pool.data?.value ?? 0;
    decls += `int ${varName} = ${initVal};\n`;
  });
  decls += `clock t;\n`;

  let transitionsXml = "";
  let transCounter = 0;

  edges.forEach((edge) => {
    const src = nodes.find((n) => n.id === edge.source);
    const tgt = nodes.find((n) => n.id === edge.target);
    if (!src || !tgt) return;

    const srcName = cleanName(src.id);
    const tgtName = cleanName(tgt.id);
    const weight = resolveEdgeValue(edge, edges, nodes);

    if (src.type === "poolNode" && tgt.type === "poolNode") {
      transitionsXml += `    <transition>\n`;
      transitionsXml += `      <source ref="id0"/>\n`;
      transitionsXml += `      <target ref="id0"/>\n`;
      transitionsXml += `      <label kind="guard">${srcName} &gt;= ${weight}</label>\n`;
      transitionsXml += `      <label kind="assignment">${srcName} = ${srcName} - ${weight}, ${tgtName} = ${tgtName} + ${weight}, t = 0</label>\n`;
      transitionsXml += `    </transition>\n`;
      transCounter++;
    }
  });

  // Handle Delays as timed transitions
  delays.forEach((delay) => {
    const delayName = cleanName(delay.id);
    const steps = Number(delay.data?.delaySteps) || Number(delay.data?.delay) || 1;

    transitionsXml += `    <transition>\n`;
    transitionsXml += `      <source ref="id0"/>\n`;
    transitionsXml += `      <target ref="id0"/>\n`;
    transitionsXml += `      <label kind="guard">t &gt;= ${steps}</label>\n`;
    transitionsXml += `      <label kind="assignment">t = 0</label>\n`;
    transitionsXml += `    </transition>\n`;
    transCounter++;
  });

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE nta PUBLIC '-//Uppaal Team//DTD Flat System 1.1//EN' 'http://www.it.uu.se/research/group/darts/uppaal/flat-1_2.dtd'>
<nta>
  <declaration>
    // Global Declarations
    ${decls.trim().replace(/\n/g, "\n    ")}
  </declaration>
  <template>
    <name>GameTemplate</name>
    <declaration>
      // Local Declarations
    </declaration>
    <location id="id0" x="0" y="0">
      <name x="-10" y="-30">Init</name>
    </location>
    <init ref="id0"/>
    ${transitionsXml.trim()}
  </template>
  <system>
    // System definition
    Game = GameTemplate();
    system Game;
  </system>
  <queries>
    <query>
      <formula>${formula || "A[] not deadlock"}</formula>
      <comment>Temporal TCTL property</comment>
    </query>
  </queries>
</nta>`;

  return xml;
}
```


## backend\src\core\verification\dispatcher.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { VerificationRegistry } from "./registry";

export interface VerificationResult {
  tool: "SPIN (LTL)" | "NuSMV (CTL)" | "PRISM (PCTL)" | "UPPAAL (TCTL)";
  code: string;
  satisfied: boolean;
  message: string;
  counterexampleNodes?: string[];
  counterexampleEdges?: string[];
}

/**
 * Dispatches a verification request by analyzing the formula syntax,
 * selecting the target model checker, transpiling the graph, and simulating the result.
 */
export function dispatchVerification(
  nodes: Node[],
  edges: Edge[],
  formula: string
): VerificationResult {
  const registry = VerificationRegistry.getInstance();
  const strategy = registry.getStrategyForFormula(formula);

  const tool = strategy.getToolName();
  const code = strategy.transpile(nodes, edges, formula);
  const solveResult = strategy.solve(nodes, edges, formula, code);

  return {
    tool,
    code,
    ...solveResult,
  };
}
```


## backend\src\core\verification\registry.ts

```ts
import { VerificationStrategy } from "./strategies/types";
import { PromelaStrategy } from "./strategies/promela.strategy";
import { SMVStrategy } from "./strategies/smv.strategy";
import { PrismStrategy } from "./strategies/prism.strategy";
import { UppaalStrategy } from "./strategies/uppaal.strategy";

export class VerificationRegistry {
  private static instance: VerificationRegistry;
  private strategies: VerificationStrategy[] = [];

  private constructor() {
    this.strategies.push(new PrismStrategy());
    this.strategies.push(new UppaalStrategy());
    this.strategies.push(new SMVStrategy());
    this.strategies.push(new PromelaStrategy());
  }

  public static getInstance(): VerificationRegistry {
    if (!VerificationRegistry.instance) {
      VerificationRegistry.instance = new VerificationRegistry();
    }
    return VerificationRegistry.instance;
  }

  public getStrategyForFormula(formula: string): VerificationStrategy {
    const strategy = this.strategies.find((s) => s.supports(formula));
    if (!strategy) {
      return this.strategies[this.strategies.length - 1];
    }
    return strategy;
  }
}
```


## backend\src\dto\balance.dto.ts

```ts
import { IsArray, ValidateNested, IsOptional, IsInt, Min, IsString, IsNotEmpty, IsNumber, IsIn, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { NodeDto, EdgeDto } from './shared-node-edge.dto';

export class TargetConfigDto {
  @IsString()
  @IsNotEmpty()
  nodeId: string;

  @IsNumber()
  targetValue: number;

  @IsInt()
  @Min(0)
  step: number;

  @IsNumber()
  @Min(0)
  weight: number;
}

export class ParameterConfigDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsIn(['edge', 'sourceRate'])
  type: 'edge' | 'sourceRate';

  @IsNumber()
  min: number;

  @IsNumber()
  max: number;
}

export class BalanceDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NodeDto)
  nodes: NodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EdgeDto)
  edges: EdgeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParameterConfigDto)
  @ArrayMinSize(1)
  parameters: ParameterConfigDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TargetConfigDto)
  @ArrayMinSize(1)
  targets: TargetConfigDto[];

  @IsOptional()
  @IsInt()
  @Min(1)
  steps?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  generations?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  popSize?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  offspringSize?: number;
}
```


## backend\src\dto\shared-node-edge.dto.ts

```ts
import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class NodeDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsObject()
  @IsNotEmpty()
  data: Record<string, any>;
}

export class EdgeDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  source: string;

  @IsString()
  @IsNotEmpty()
  target: string;

  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}
```


## backend\src\dto\simulation.dto.ts

```ts
import { IsArray, ValidateNested, IsOptional, IsInt, Min, IsString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { NodeDto, EdgeDto } from './shared-node-edge.dto';

export class SimulationStepDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NodeDto)
  nodes: NodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EdgeDto)
  edges: EdgeDto[];
}

export class SimulationRunDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NodeDto)
  nodes: NodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EdgeDto)
  edges: EdgeDto[];

  @IsOptional()
  @IsInt()
  @Min(1)
  steps?: number;
}

export class ScenarioAnalysisDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NodeDto)
  nodes: NodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EdgeDto)
  edges: EdgeDto[];

  @IsString()
  @IsNotEmpty()
  scenarioScript: string;
}
```


## backend\src\dto\verify.dto.ts

```ts
import { IsArray, ValidateNested, IsString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { NodeDto, EdgeDto } from './shared-node-edge.dto';

export class VerifyDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NodeDto)
  nodes: NodeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EdgeDto)
  edges: EdgeDto[];

  @IsString()
  @IsNotEmpty()
  formula: string;
}
```


## backend\src\simulation\simulation.controller.ts

```ts
import { Body, Controller, HttpCode, HttpStatus, Post, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SimulationService } from './simulation.service';
import { SimulationStepDto, SimulationRunDto, ScenarioAnalysisDto } from '../dto/simulation.dto';

@ApiTags('Simulation')
@Controller('simulation')
export class SimulationController {
  constructor(
    @Inject(SimulationService)
    private readonly simulationService: SimulationService
  ) {}

  @Post('step')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Execute one simulation step' })
  @ApiResponse({ status: 200, description: 'Calculates the node values for the next step.' })
  step(@Body() body: SimulationStepDto) {
    return this.simulationService.step(body.nodes as any, body.edges as any);
  }

  @Post('deadlock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Detect graph deadlock states' })
  @ApiResponse({ status: 200, description: 'Returns deadlocked nodes.' })
  deadlock(@Body() body: SimulationStepDto) {
    return this.simulationService.detectDeadlocks(body.nodes as any, body.edges as any);
  }

  @Post('clustering')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Compute graph clustering modularity' })
  @ApiResponse({ status: 200, description: 'Returns clustering modularity score and partitions.' })
  clustering(@Body() body: SimulationStepDto) {
    return this.simulationService.computeModularity(body.nodes as any, body.edges as any);
  }

  @Post('scenario')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Analyze scenario script execution' })
  @ApiResponse({ status: 200, description: 'Executes scenario steps on nodes/edges.' })
  scenario(@Body() body: ScenarioAnalysisDto) {
    return this.simulationService.analyzeScenario(body.nodes as any, body.edges as any, body.scenarioScript);
  }

  @Post('run')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Run complete multi-step simulation' })
  @ApiResponse({ status: 200, description: 'Simulates multiple steps and returns timeline history.' })
  run(@Body() body: SimulationRunDto) {
    return this.simulationService.run(body.nodes as any, body.edges as any, body.steps);
  }
}
```


## backend\src\simulation\simulation.module.ts

```ts
import { Module } from '@nestjs/common';
import { SimulationController } from './simulation.controller';
import { SimulationService } from './simulation.service';

@Module({
  controllers: [SimulationController],
  providers: [SimulationService],
})
export class SimulationModule {}
```


## backend\src\simulation\simulation.service.ts

```ts
import { Injectable } from '@nestjs/common';
import { TreeBasedEngine } from '../core/simulation/tree/tree-engine';
import { groupTreesByPriority } from '../core/simulation/tree/tree-builder';
import { SimNode, SimEdge } from '../core/simulation/core/types';
import { TransferTreeNode } from '../core/simulation/tree/tree-types';
import { resolveEdgeValue } from '../core/simulation/utils';

// Core imports migrated from lib/
import { detectDeadlocks } from '../core/deadlock/graph';
import { runCommunityDetection } from '../core/clustering/louvain';
import { parseScenario } from '../core/scenario/parser';
import { analyzeReachability } from '../core/scenario/reachability';

import { Node, Edge } from '@xyflow/react';

@Injectable()
export class SimulationService {
  step(nodes: SimNode[], edges: SimEdge[]) {
    const statePatches: Array<{ nodeId: string; data: any }> = [];

    const engine = new TreeBasedEngine(nodes, edges, {
      commitStore: (nodeId, data) => {
        statePatches.push({ nodeId, data });
      },
    });

    const plan = engine.step();

    const mergeConsumerTrees = (trees: TransferTreeNode[]): TransferTreeNode[] => {
      const consumerMap = new Map<string, { amount: number; tree: TransferTreeNode }>();
      const otherTrees: TransferTreeNode[] = [];

      for (const tree of trees) {
        if (tree.targetType === 'consumer') {
          const key = `${tree.sourceId}->${tree.targetId}`;
          const existing = consumerMap.get(key);
          if (existing) {
            existing.amount += tree.amount;
          } else {
            consumerMap.set(key, { amount: tree.amount, tree: { ...tree } });
          }
        } else {
          otherTrees.push(tree);
        }
      }

      const merged: TransferTreeNode[] = [...otherTrees];
      for (const { amount, tree } of consumerMap.values()) {
        const edge = engine.getEdge(tree.edgeId);
        let limit = 1;
        if (edge) {
          limit = resolveEdgeValue(edge, engine.getEdges(), engine.getNodes());
        }
        const capped = Math.min(amount, limit);
        if (capped > 0) {
          merged.push({ ...tree, amount: capped });
        }
      }
      return merged;
    };

    const mergedTrees = mergeConsumerTrees(plan.trees);
    const groups = groupTreesByPriority(mergedTrees);

    plan.trees = mergedTrees;
    plan.groups = groups;

    if (plan.processedTrees > 0) {
      engine.executeTrees(plan.trees);
    }

    engine.advanceTime();
    const events = engine.consumeEvents();

    return {
      trees: plan.trees,
      groups: plan.groups,
      processedTrees: plan.processedTrees,
      statePatches,
      events,
      time: engine.getTime(),
    };
  }

  detectDeadlocks(nodes: Node[], edges: Edge[]) {
    return detectDeadlocks(nodes, edges);
  }

  computeModularity(nodes: Node[], edges: Edge[]) {
    const clusters = runCommunityDetection(nodes, edges);
    return { clusters };
  }

  analyzeScenario(nodes: Node[], edges: Edge[], scenarioScript: string) {
    const graph = parseScenario(scenarioScript);
    const results = analyzeReachability(graph);
    return results;
  }

  run(nodes: SimNode[], edges: SimEdge[], steps = 30) {
    const engine = new TreeBasedEngine(nodes, edges);
    const poolNodes = nodes.filter((n) => n.type === "pool" || n.data?.struct === "pool");
    const data: Record<string, number | string | boolean | undefined>[] = [];

    const getPoolValue = (nodeId: string): number => {
      const state = engine.getNodeState(nodeId);
      return state?.type === "pool" ? state.value : 0;
    };

    for (let s = 0; s <= steps; s++) {
      const entry: Record<string, number | string | boolean | undefined> = { step: s };
      poolNodes.forEach((node) => {
        const nodeName = String(node.data?.name || node.data?.label || node.id);
        entry[nodeName] = getPoolValue(node.id);
      });
      data.push(entry);

      if (s < steps) {
        const stepResult = engine.step();
        engine.executeTrees(stepResult.trees);
        engine.advanceTime();
      }
    }
    return { data };
  }
}
```


## backend\src\verify\verify.controller.ts

```ts
import { Body, Controller, HttpCode, HttpStatus, Post, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { VerifyService } from './verify.service';
import { VerifyDto } from '../dto/verify.dto';

@ApiTags('Verification')
@Controller('verify')
export class VerifyController {
  constructor(
    @Inject(VerifyService)
    private readonly verifyService: VerifyService
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify temporal logic formula on graph state' })
  @ApiResponse({ status: 200, description: 'Performs verification checks and returns results.' })
  verify(@Body() body: VerifyDto) {
    return this.verifyService.verify(body.nodes as any, body.edges as any, body.formula);
  }
}
```


## backend\src\verify\verify.module.ts

```ts
import { Module } from '@nestjs/common';
import { VerifyController } from './verify.controller';
import { VerifyService } from './verify.service';

@Module({
  controllers: [VerifyController],
  providers: [VerifyService],
})
export class VerifyModule {}
```


## backend\src\verify\verify.service.ts

```ts
import { Injectable } from '@nestjs/common';
import { dispatchVerification, VerificationResult } from '../core/verification/dispatcher';
import { Node, Edge } from '@xyflow/react';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class VerifyService {
  async verify(nodes: Node[], edges: Edge[], formula: string): Promise<VerificationResult & { cliExecuted: boolean }> {
    const result = dispatchVerification(nodes, edges, formula);

    const tempDir = path.join(os.tmpdir(), 'tula-verify');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    let cliExecuted = false;
    let satisfied = result.satisfied;
    let message = result.message;
    let counterexampleNodes = result.counterexampleNodes || [];
    let counterexampleEdges = result.counterexampleEdges || [];

    if (result.tool === 'NuSMV (CTL)') {
      const smvFilePath = path.join(tempDir, `model_${Date.now()}.smv`);
      fs.writeFileSync(smvFilePath, result.code, 'utf8');

      try {
        console.log(`[Verifier] Attempting execution: NuSMV "${smvFilePath}"`);
        const output = await this.runCommand(`NuSMV "${smvFilePath}"`);
        cliExecuted = true;
        
        if (output.includes('is true')) {
          satisfied = true;
          message = 'Свойство верифицировано успешно с помощью NuSMV (CTL).';
          counterexampleNodes = [];
          counterexampleEdges = [];
        } else if (output.includes('is false')) {
          satisfied = false;
          message = 'Свойство нарушено (Violation) согласно NuSMV.';
          const lines = output.split('\n');
          const traceNodes = new Set<string>();
          for (const line of lines) {
            const match = line.match(/([a-zA-Z0-9_]+)\s*=\s*([0-9]+)/);
            if (match) {
              const varName = match[1];
              const targetNode = nodes.find(n => {
                const name = n.data?.name || n.data?.label || n.id;
                return String(name).replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase() === varName.toLowerCase();
              });
              if (targetNode) {
                traceNodes.add(targetNode.id);
              }
            }
          }
          if (traceNodes.size > 0) {
            counterexampleNodes = Array.from(traceNodes);
          }
        }
      } catch (err) {
        console.log(`[Verifier] NuSMV CLI execution failed or NuSMV is not installed. Using local simulation fallback.`);
      } finally {
        this.safeDelete(smvFilePath);
      }
    } 
    else if (result.tool === 'SPIN (LTL)') {
      const pmlFilePath = path.join(tempDir, `model_${Date.now()}.pml`);
      fs.writeFileSync(pmlFilePath, result.code, 'utf8');

      try {
        console.log(`[Verifier] Attempting execution: spin -a "${pmlFilePath}"`);
        await this.runCommand(`spin -a "${pmlFilePath}"`, tempDir);
        const gccCmd = os.platform() === 'win32' ? 'gcc -o pan.exe pan.c' : 'gcc -o pan pan.c';
        await this.runCommand(gccCmd, tempDir);
        const panCmd = os.platform() === 'win32' ? 'pan.exe -a' : './pan -a';
        const panOutput = await this.runCommand(panCmd, tempDir);
        cliExecuted = true;

        if (panOutput.includes('errors: 0')) {
          satisfied = true;
          message = 'Свойство верифицировано успешно с помощью SPIN (LTL).';
          counterexampleNodes = [];
          counterexampleEdges = [];
        } else {
          satisfied = false;
          message = 'Свойство нарушено (Violation) согласно SPIN. Обнаружен контрпример.';
        }
      } catch (err) {
        console.log(`[Verifier] SPIN CLI execution failed or SPIN/gcc is not installed. Using local simulation fallback.`);
      } finally {
        this.safeDelete(pmlFilePath);
        this.safeDelete(path.join(tempDir, 'pan.c'));
        this.safeDelete(path.join(tempDir, 'pan.h'));
        this.safeDelete(path.join(tempDir, 'pan.exe'));
        this.safeDelete(path.join(tempDir, 'pan'));
      }
    }

    return {
      ...result,
      satisfied,
      message,
      counterexampleNodes,
      counterexampleEdges,
      cliExecuted,
    };
  }

  private runCommand(cmd: string, cwd?: string): Promise<string> {
    return new Promise((resolve, reject) => {
      exec(cmd, { cwd }, (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve(stdout + '\n' + stderr);
        }
      });
    });
  }

  private safeDelete(filePath: string) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {
      // ignore
    }
  }
}
```


## backend\src\app.module.ts

```ts
import { Module } from '@nestjs/common';
import { SimulationModule } from './simulation/simulation.module';
import { VerifyModule } from './verify/verify.module';
import { BalanceModule } from './balance/balance.module';

@Module({
  imports: [SimulationModule, VerifyModule, BalanceModule],
})
export class AppModule {}
```


## backend\src\main.ts

```ts
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Tula Simulation API')
    .setDescription('API documentation for the Tula balance and simulation engine')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 5000;
  await app.listen(port);
  console.log(`NestJS Backend Server is running on: http://localhost:${port}`);
  console.log(`Swagger documentation is available at: http://localhost:${port}/api/docs`);
}
bootstrap();
```


## backend\jest.config.js

```js
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^shared$': '<rootDir>/../../shared/src/index.ts',
    '^shared/(.*)$': '<rootDir>/../../shared/src/$1',
    '^@/lib/(.*)$': '<rootDir>/core/$1',
  },
};
```


## frontend\app\api\balance\route.ts

```ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const {
      nodes,
      edges,
      parameters,
      targets,
      steps,
      generations,
      popSize,
      offspringSize,
    } = await req.json();

    if (!nodes || !edges || !parameters || !targets || targets.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields for balancing" },
        { status: 400 }
      );
    }

    // 1. Try to proxy the call to NestJS backend server
    try {
      const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
      const backendRes = await fetch(`${backendUrl}/balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes,
          edges,
          parameters,
          targets,
          steps,
          generations,
          popSize,
          offspringSize,
        }),
        signal: AbortSignal.timeout(10000), // Balancing might take longer
      });

      if (backendRes.ok) {
        const data = await backendRes.json();
        return NextResponse.json(data);
      }
    } catch (err) {
      console.log("[Gateway] NestJS balancing server offline, falling back to limited mode.");
    }

    // 2. Limited client fallback mode
    return NextResponse.json({
      bestParams: {},
      fitness: 999999,
      reports: [],
      isLimitedFallback: true,
      message: "[Local Fallback Mode] NestJS backend is offline. Parameter balancing requires the backend server.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal Server Error during parameter balancing" },
      { status: 500 }
    );
  }
}
```


## frontend\app\api\simulation\clustering\route.ts

```ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges } = await req.json();

    if (!nodes || !edges) {
      return NextResponse.json(
        { error: "Missing required fields: nodes or edges" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/clustering`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodes, edges }),
      signal: AbortSignal.timeout(3000),
    });

    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }

    throw new Error("NestJS server error");
  } catch (err: any) {
    return NextResponse.json(
      { error: "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
```


## frontend\app\api\simulation\deadlock\route.ts

```ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges } = await req.json();

    if (!nodes || !edges) {
      return NextResponse.json(
        { error: "Missing required fields: nodes or edges" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/deadlock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodes, edges }),
      signal: AbortSignal.timeout(3000),
    });

    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }

    throw new Error("NestJS server error");
  } catch (err: any) {
    return NextResponse.json(
      { error: "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
```


## frontend\app\api\simulation\run\route.ts

```ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, steps } = await req.json();

    if (!nodes || !edges) {
      return NextResponse.json(
        { error: "Missing required fields: nodes or edges" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodes, edges, steps }),
      signal: AbortSignal.timeout(5000),
    });

    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }

    throw new Error("NestJS server error");
  } catch (err: any) {
    return NextResponse.json(
      { error: "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
```


## frontend\app\api\simulation\scenario\route.ts

```ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, scenarioScript } = await req.json();

    if (!nodes || !edges || !scenarioScript) {
      return NextResponse.json(
        { error: "Missing required fields: nodes, edges, or scenarioScript" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/scenario`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodes, edges, scenarioScript }),
      signal: AbortSignal.timeout(3000),
    });

    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }

    throw new Error("NestJS server error");
  } catch (err: any) {
    return NextResponse.json(
      { error: "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
```


## frontend\app\api\simulation\step\route.ts

```ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges } = await req.json();

    if (!nodes || !edges) {
      return NextResponse.json(
        { error: "Missing required fields: nodes or edges" },
        { status: 400 }
      );
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
    const backendRes = await fetch(`${backendUrl}/simulation/step`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodes, edges }),
      signal: AbortSignal.timeout(3000),
    });

    if (backendRes.ok) {
      const data = await backendRes.json();
      return NextResponse.json(data);
    }

    throw new Error("NestJS server error");
  } catch (err: any) {
    return NextResponse.json(
      { error: "NestJS backend server is offline or returned an error" },
      { status: 503 }
    );
  }
}
```


## frontend\app\api\verify\route.ts

```ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { nodes, edges, formula } = await req.json();

    if (!nodes || !edges || !formula) {
      return NextResponse.json(
        { error: "Missing required fields: nodes, edges, or formula" },
        { status: 400 }
      );
    }

    // 1. Try to proxy the call to NestJS backend server
    try {
      const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
      const backendRes = await fetch(`${backendUrl}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges, formula }),
        signal: AbortSignal.timeout(3000),
      });

      if (backendRes.ok) {
        const data = await backendRes.json();
        return NextResponse.json(data);
      }
    } catch (err) {
      console.log("[Gateway] NestJS verification server offline, falling back to limited mode.");
    }

    // 2. Limited client fallback mode
    return NextResponse.json({
      satisfied: false,
      message: "[Local Fallback Mode] Backend is currently offline. Verification solver is disabled.",
      tool: "none",
      code: "",
      isLimitedFallback: true,
      cliExecuted: false,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
```


## frontend\app\features\abstractions\components\abstraction-concrete-config.tsx

```tsx
// app/features/abstractions/components/abstraction-concrete-config.tsx
import React, { useCallback, useMemo, useState } from "react";
import { useStore } from "@/app/store/store";
import { Node } from "@xyflow/react";
import { BaseNodeData } from "../../nodes/model/node.types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface PendingEventReference {
  sourceId: string;
  referenceNodeId: string;
  operator: '+' | '-';
  expectedAbstractionName: string;
  expectedStateName: string;
}

interface AbstractionConcreteConfigProps {
  entityNode: Node;
  onClose: () => void;
}

export const AbstractionConcreteConfig: React.FC<AbstractionConcreteConfigProps> = ({
  entityNode,
  onClose,
}) => {
  const { updateNodeData, abstractions, nodes, addEdge } = useStore();
  const templateId = entityNode.data?.templateId as string | undefined;
  const abstraction = templateId ? abstractions.find((a) => a.id === templateId) : undefined;

  const allNodes = nodes;
  const siblingEntities = useMemo(() => {
    return allNodes.filter(
      (n) => n.type === "entityNode" && n.data?.templateId === templateId && n.id !== entityNode.id
    );
  }, [allNodes, templateId, entityNode.id]);

  const children = useMemo(() => {
    return allNodes.filter((n) => n.parentId === entityNode.id);
  }, [allNodes, entityNode.id]);

  const pendingRefs = (entityNode.data?.pendingEventReferences as PendingEventReference[]) || [];

  // Храним для каждого pending только выбранный entityId
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);

  const bindPendingEvent = useCallback(async (
    pending: PendingEventReference,
    targetEntityId: string,
    targetStateId: string
  ) => {
    const { sourceId, referenceNodeId, expectedStateName } = pending;

    const refNode = children.find(c => c.id === referenceNodeId);
    const targetEntityNode = allNodes.find(n => n.id === targetEntityId);
    const stateNode = allNodes.find(n => n.id === targetStateId);
    if (!refNode) return;

    updateNodeData(referenceNodeId, {
      targetNodeId: targetStateId,
      targetNodeName: `ref_${(targetEntityNode?.data as BaseNodeData)?.name || ""}.${expectedStateName}`,
      label: `${(stateNode?.data as BaseNodeData)?.label || ""}`,
      pending: false,
    });

    const updatedPending = pendingRefs.filter(p => p.referenceNodeId !== referenceNodeId);
    updateNodeData(entityNode.id, { pendingEventReferences: updatedPending });

    const concreteBindings = (entityNode.data?.concreteBindings as { events?: Record<string, { targetEntityId: string; targetStateId: string }> } | undefined) || { events: {} };
    updateNodeData(entityNode.id, {
      concreteBindings: {
        ...concreteBindings,
        events: {
          ...concreteBindings.events,
          [sourceId]: { targetEntityId, targetStateId }
        }
      }
    });
  }, [children, pendingRefs, updateNodeData, addEdge, entityNode.id]);

  if (!abstraction) return null;

  const eventsToRender = abstraction.events.map(abstractEvent => {
    const effect = abstractEvent.effects[0];
    const expectedAbstractionName = abstractEvent.targetAbstractionName;
    const isTargetScope = effect?.targetStateScope === 'target';
    const pending = isTargetScope ? pendingRefs.filter(p => p.expectedAbstractionName === expectedAbstractionName && (p.expectedStateName === effect.targetStateName || p.expectedStateName === effect.valueStateName)) : null;
    return {
      abstractEvent,
      effect,
      isTargetScope,
      expectedAbstractionName,
      pending,
    };
  });

  const selfDisplayName = entityNode.data?.name as string || "Self";

  return (
    <Sheet open={true} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" style={{ maxWidth: "40rem", width: "40rem" }} className="flex flex-col p-0">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>Конкретная настройка: {entityNode.data?.name as string}</SheetTitle>
          <SheetDescription>
            Укажите начальные значения и привязки для экземпляра абстракции.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="states" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="mx-6 w-fit">
            <TabsTrigger value="states">Состояния</TabsTrigger>
            <TabsTrigger value="events">События</TabsTrigger>
          </TabsList>
          <ScrollArea className="flex-1 px-6">
            {/* Вкладка состояний – без изменений */}
            <TabsContent value="states" className="mt-4 space-y-4">
              {children.filter((n) => n.type === "poolNode").map((pool) => {
                const abstractState = abstraction.states.find(s => s.id === (pool.data as BaseNodeData)?.abstractStateId);
                if (!abstractState) return null;
                return (
                  <div key={pool.id} className="border rounded-lg p-4 space-y-3">
                    <div className="font-medium">{abstractState.name}</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Начальное значение</Label>
                        <Input
                          type="number"
                          value={(pool.data as BaseNodeData)?.initialValue as number ?? 0}
                          onChange={(e) => updateNodeData(pool.id, { initialValue: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <Label>Отправлять (sendAmount)</Label>
                        <Input
                          type="number"
                          value={(pool.data as BaseNodeData)?.sendAmount as number ?? 0}
                          onChange={(e) => updateNodeData(pool.id, { sendAmount: e.target.value ? Number(e.target.value) : undefined })}
                        />
                      </div>
                      {abstractState.type === "list" && (
                        <div className="col-span-2">
                          <Label>Привязать к конкретной сущности (цель для списка)</Label>
                          <Select
                            value={(pool.data as BaseNodeData)?.concreteTargetPoolId as string ?? ""}
                            onValueChange={(val) => updateNodeData(pool.id, { concreteTargetPoolId: val })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Выберите экземпляр" />
                            </SelectTrigger>
                            <SelectContent>
                              {siblingEntities.map((ent) => (
                                <SelectItem key={ent.id} value={ent.id}>
                                  {ent.data?.name as string}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </TabsContent>

            {/* Вкладка событий – упрощённая привязка */}
            <TabsContent value="events" className="mt-4 space-y-4">
              {eventsToRender.map(({ abstractEvent, effect, isTargetScope, expectedAbstractionName, pending }) => {
                if (!effect) return null;

                if (isTargetScope && pending) {
                  const targetEntityOptions = siblingEntities.filter(e => 
                    e.data?.templateId && 
                    abstractions.find(a => a.id === e.data.templateId)?.name === expectedAbstractionName
                  );

                  // Автоматический поиск состояния при выборе сущности
                  const handleEntitySelect = (entityId: string) => {
                    console.log("Selected entity for pending event effect:", { entityId});
                    const targetEntity = allNodes.find(n => n.id === entityId);
                    console.log("Target entity for pending event effect:", { targetEntity });
                    if (targetEntity && targetEntity.type === "entityNode") {
                      const states = allNodes.filter((n) => n.parentId === targetEntity.id && n.type === "poolNode");
                      const expectedNamesSet = new Set(pending.map(p => p.expectedStateName));
                      const statesNamesSet = new Set(
                        states.map(s => (s.data as BaseNodeData)?.name).filter(Boolean)
                      );

                      const missingExpectedNames = [...expectedNamesSet].filter(name => !statesNamesSet.has(name));
                      if (missingExpectedNames.length > 0) {
                        missingExpectedNames.forEach(name => 
                          console.warn(`State "${name}" not found in entity ${(targetEntity.data as BaseNodeData)?.name}`)
                        );
                        setSelectedEntity(entityId);
                      } else {
                        setSelectedEntity(entityId);
                      }
                    }
                  };

                  const handleBind = () => {
                    if (!selectedEntity) return;
                    const targetEntity = allNodes.find(n => n.id === selectedEntity);
                    if (!targetEntity) return;
                    const states = allNodes.filter((n) => n.parentId === targetEntity.id && n.type === "poolNode");
                    const expectedNames = new Set(pending.map(p => p.expectedStateName));
                    const matchingStates = states.filter(s => expectedNames.has((s.data as BaseNodeData)?.name as string));

                    const statesNamesSet = new Set(
                      states.map(s => (s.data as BaseNodeData)?.name).filter(Boolean)
                    );

                    const missingExpectedNames = [...expectedNames].filter(name => !statesNamesSet.has(name));
                    if (missingExpectedNames.length > 0) {
                      missingExpectedNames.forEach(name => 
                        console.warn(`Состояние "${name}" не найдено в выбранной сущности`)
                      );
                    } else {
                      pending.forEach(p => {
                        const match = matchingStates.find(s => (s.data as BaseNodeData)?.name === p.expectedStateName)
                        bindPendingEvent(p, selectedEntity, match?.id as string);
                      });
                    }
                  };

                  return (
                    <div key={abstractEvent.id} className="border rounded-lg p-4 space-y-3">
                      <div className="font-medium">{abstractEvent.name}</div>
                      {pending.map((p) => {
                        console.log("Pending reference for event effect:", { p });
                        return (
                        <div key={p.referenceNodeId} className="font-medium">(требует привязки к {p.expectedAbstractionName}.{p.expectedStateName})</div>
                      )})}
                      <div>
                        <Label>Целевая сущность ({expectedAbstractionName})</Label>
                        <Select
                          value={selectedEntity ?? ""}
                          onValueChange={handleEntitySelect}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Выберите сущность" />
                          </SelectTrigger>
                          <SelectContent>
                            {targetEntityOptions.map((ent) => (
                              <SelectItem key={ent.id} value={ent.id}>
                                {ent.data?.name as string}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {selectedEntity && (
                        <Button onClick={handleBind} variant="default">
                          Привязать и создать ребро
                        </Button>
                      )}
                    </div>
                  );
                } 
                else {
                  // Self-событие или уже привязанное
                  let targetDisplayName = selfDisplayName;
                  const refNode = children.find(c => c.type === "referenceNode" && (c.data as BaseNodeData)?.targetNodeId && ((c.data as BaseNodeData).name as string)?.startsWith('ref_'));
                  if (refNode && (refNode.data as BaseNodeData)?.targetNodeId) {
                    const poolNode = allNodes.find(n => n.id === (refNode.data as BaseNodeData).targetNodeId);
                    if (poolNode && (poolNode.data as BaseNodeData)?.parentEntityId) {
                      const parent = allNodes.find(n => n.id === (poolNode.data as BaseNodeData).parentEntityId);
                      targetDisplayName = (parent?.data as BaseNodeData)?.name as string || "Target";
                    }
                  }

                  return (
                    <div key={abstractEvent.id} className="border rounded-lg p-4 space-y-3">
                      <div className="font-medium">{abstractEvent.name}</div>
                      <div>Тип: {effect.operator === '+' ? 'Ресурсное (сплошное)' : 'Триггерное (пунктир)'}</div>
                      <div>Цель: {targetDisplayName}</div>
                      <div className="space-y-2">
                        <Label className="font-semibold">Эффекты</Label>
                        <div className="border rounded p-3 bg-muted/20">
                          <span className="text-sm font-mono">
                            {effect.targetStateName || effect.targetStateId} {effect.operator} {effect.valueMode === 'literal' ? effect.literalValue : '...'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
              })}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};
```


## frontend\app\features\abstractions\components\abstraction-editor.tsx

```tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useStore } from "@/app/store/store";
import { EntityAbstraction, AbstractState, AbstractEvent } from "../types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Save, X } from "lucide-react";
import { nanoid } from "nanoid/non-secure";
import { AbstractStateType } from "shared";
import { AbstractionForm } from "./abstraction-form";
import { StateList } from "./state-list";
import { EventList } from "./event-list";

interface AbstractionEditorProps {
  abstractionId?: string | null;
  onClose: () => void;
}

export const AbstractionEditor: React.FC<AbstractionEditorProps> = ({ abstractionId, onClose }) => {
  const abstractions = useStore((state) => state.abstractions);
  const addAbstraction = useStore((state) => state.addAbstraction);
  const updateAbstraction = useStore((state) => state.updateAbstraction);

  const existing = abstractionId ? abstractions.find((a) => a.id === abstractionId) : undefined;

  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [states, setStates] = useState<AbstractState[]>(existing?.states ?? []);
  const [events, setEvents] = useState<AbstractEvent[]>(existing?.events ?? []);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setDescription(existing.description);
      setStates(existing.states);
      setEvents(existing.events);
    }
  }, [existing]);

  const handleSave = () => {
    if (!name.trim()) return;
    const abstractionData = { name, description, states, events };
    if (abstractionId) {
      updateAbstraction(abstractionId, abstractionData);
    } else {
      addAbstraction(abstractionData);
    }
    onClose();
  };

  const addState = () => {
    const newState: AbstractState = {
      id: nanoid(),
      name: "",
      type: AbstractStateType.Int,
      range: [0, 100],
      initialValue: 0,
    };
    setStates((prev) => [...prev, newState]);
    setIsDirty(true);
  };

  const updateState = (id: string, updates: Partial<AbstractState>) => {
    setStates((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    setIsDirty(true);
  };

  const removeState = (id: string) => {
    setStates((prev) => prev.filter((s) => s.id !== id));
    setIsDirty(true);
  };

  const addEvent = () => {
    const newEvent: AbstractEvent = {
      id: nanoid(),
      name: "",
      effects: [],
      hasTrigger: false,
      triggerEventScope: undefined,
      triggerEventName: undefined,
    };
    setEvents((prev) => [...prev, newEvent]);
    setIsDirty(true);
  };

  const updateEvent = (id: string, updates: Partial<AbstractEvent>) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
    setIsDirty(true);
  };

  const removeEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setIsDirty(true);
  };

  // Формируем список абстракций для выбора в EventEditor
  const availableAbstractions = useMemo(() => {
    if (abstractionId) return abstractions;
    // Для новой абстракции добавляем её саму в список, если имя не пустое
    if (!name.trim()) return abstractions;
    const draftAbstraction: EntityAbstraction = {
      id: "draft",
      name,
      description,
      states,
      events,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return [...abstractions, draftAbstraction];
  }, [abstractions, abstractionId, name, description, states, events]);

  return (
    <Sheet open={true} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="flex flex-col p-0 sm:max-w-none" style={{ maxWidth: "42rem", width: "42rem" }}>
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>{abstractionId ? "Редактирование абстракции" : "Новая абстракция"}</SheetTitle>
          <SheetDescription>Определите абстрактную сущность, её состояния и события.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="space-y-6 p-6">
              {/* Основная информация */}
              <AbstractionForm
                name={name}
                onChangeName={(val) => { setName(val); setIsDirty(true); }}
                description={description}
                onChangeDescription={(val) => { setDescription(val); setIsDirty(true); }}
              />

              {/* Вкладки состояний и событий */}
              <Tabs defaultValue="states" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="states">Состояния</TabsTrigger>
                  <TabsTrigger value="events">События</TabsTrigger>
                </TabsList>

                <TabsContent value="states" className="mt-4">
                  <StateList
                    states={states}
                    availableAbstractions={availableAbstractions}
                    abstractionName={name}
                    onAddState={addState}
                    onUpdateState={updateState}
                    onRemoveState={removeState}
                  />
                </TabsContent>

                <TabsContent value="events" className="mt-4">
                  <EventList
                    events={events}
                    availableAbstractions={availableAbstractions}
                    states={states}
                    abstractionName={name}
                    onAddEvent={addEvent}
                    onUpdateEvent={updateEvent}
                    onRemoveEvent={removeEvent}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            <X className="mr-2 h-4 w-4" />
            Отмена
          </Button>
          <Button onClick={handleSave} disabled={!name.trim()}>
            <Save className="mr-2 h-4 w-4" />
            Сохранить
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
```


## frontend\app\features\abstractions\components\abstraction-form.tsx

```tsx
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormSection } from "@/app/features/forms/components/form-section";

interface AbstractionFormProps {
  name: string;
  onChangeName: (value: string) => void;
  description: string;
  onChangeDescription: (value: string) => void;
}

export const AbstractionForm: React.FC<AbstractionFormProps> = ({
  name,
  onChangeName,
  description,
  onChangeDescription,
}) => {
  return (
    <FormSection title="Основное" description="Название и описание абстракции">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="abstraction-name">Название абстракции *</Label>
          <Input
            id="abstraction-name"
            placeholder="Например, Card, Player"
            value={name}
            onChange={(e) => onChangeName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="abstraction-description">Описание</Label>
          <Textarea
            id="abstraction-description"
            placeholder="Краткое описание абстракции"
            value={description}
            onChange={(e) => onChangeDescription(e.target.value)}
            rows={3}
          />
        </div>
      </div>
    </FormSection>
  );
};
```


## frontend\app\features\abstractions\components\abstraction-library-sidebar.tsx

```tsx
"use client";

import { useCallback, useState } from "react";
import { Plus, Library, Trash2, Copy, Edit } from "lucide-react";
import { useStore } from "@/app/store/store";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AbstractionEditor } from "./abstraction-editor";
import { useAbstractionInstantiation } from "../hooks/use-abstraction-instantiation";
import { DraggableNode } from "@/app/features/nodes/components/draggable-node";
import { isInsideFlow } from "@shared-utils/flow-position";
import { useReactFlow } from "@xyflow/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnalyticsSidebar } from "@/app/features/canvas/components/analytics-sidebar";

export const AbstractionLibrarySidebar = () => {
  const abstractions = useStore((state) => state.abstractions);
  const removeAbstraction = useStore((state) => state.removeAbstraction);
  const duplicateAbstraction = useStore((state) => state.duplicateAbstraction);
  const { open } = useRightSidebar();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { screenToFlowPosition } = useReactFlow();
  const { instantiateAbstraction } = useAbstractionInstantiation();

  const handleDrop = useCallback(
    async (abstractionId: string, screenPosition: { x: number; y: number }) => {
      if (!isInsideFlow(screenPosition)) return;
      const flowPosition = screenToFlowPosition(screenPosition);
      await instantiateAbstraction(abstractionId, flowPosition);
    },
    [instantiateAbstraction, screenToFlowPosition]
  );

  return (
    <>
      <div
        className={cn(
          "border-l bg-background transition-all duration-300 overflow-hidden z-10",
          open ? "w-96" : "w-0"
        )}
      >
        <div className="w-96 h-full flex flex-col">
          <Tabs defaultValue="abstractions" className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid grid-cols-2 p-1 bg-neutral-50/70 rounded-none border-b border-neutral-200/60 sticky top-0 z-40">
              <TabsTrigger value="abstractions" className="text-xs py-2 font-medium tracking-wide transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">Библиотека</TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs py-2 font-medium tracking-wide transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">Аналитика</TabsTrigger>
            </TabsList>
            
            <TabsContent value="abstractions" className="flex-1 flex flex-col overflow-hidden m-0">
              <SidebarHeader className="border-b px-3 py-3 bg-neutral-50/30">
                <div className="flex items-center gap-2">
                  <Library className="h-4 w-4 text-indigo-600" />
                  <div className="text-sm font-semibold text-neutral-800">Библиотека абстракций</div>
                </div>
              </SidebarHeader>

              <div className="p-3">
                <Button
                  onClick={() => {
                    setEditingId(null);
                    setEditorOpen(true);
                  }}
                  className="w-full justify-start gap-2 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                  Новая абстракция
                </Button>
              </div>
              <Separator className="opacity-60" />

              <SidebarContent className="flex-1 overflow-hidden">
                <div className="px-3 py-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Доступные абстракции
                </div>
                <ScrollArea className="h-[calc(100vh-10rem)] px-3 pb-3">
                  {abstractions.length === 0 ? (
                    <div className="rounded-md border border-dashed p-3 text-xs text-muted-foreground text-center">
                      Нет абстракций. Создайте первую.
                    </div>
                  ) : (
                    <SidebarMenu className="space-y-2">
                      {abstractions.map((abs) => (
                        <SidebarMenuItem key={abs.id} className="animate-fade-in-up">
                          <Card className="shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 border-neutral-200/80">
                            <CardContent className="p-3">
                              <div className="flex items-center justify-between">
                                <div className="font-semibold text-sm text-neutral-800 truncate">{abs.name}</div>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 hover:bg-neutral-100 hover:text-indigo-600 transition-colors"
                                    onClick={() => {
                                      setEditingId(abs.id);
                                      setEditorOpen(true);
                                    }}
                                  >
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 hover:bg-neutral-100 hover:text-emerald-600 transition-colors"
                                    onClick={() => duplicateAbstraction(abs.id)}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                    onClick={() => removeAbstraction(abs.id)}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                              <div className="text-xs text-neutral-500 truncate mt-1">
                                {abs.description || "Без описания"}
                              </div>
                              <DraggableNode
                                nodeType="abstraction"
                                className="mt-2.5 w-full text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 rounded-lg py-2 text-center font-semibold border border-indigo-100/50 transition-all cursor-grab active:cursor-grabbing select-none"
                                onDrop={(_, pos) => handleDrop(abs.id, pos)}
                                tooltipLabel={`Перетащите для создания экземпляра ${abs.name}`}
                                payload={{ abstractionId: abs.id }}
                              >
                                Перетащить на холст
                              </DraggableNode>
                            </CardContent>
                          </Card>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  )}
                </ScrollArea>
              </SidebarContent>
            </TabsContent>

            <TabsContent value="analytics" className="flex-1 flex flex-col overflow-hidden m-0">
              <AnalyticsSidebar />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      {editorOpen && (
        <AbstractionEditor abstractionId={editingId} onClose={() => setEditorOpen(false)} />
      )}
    </>
  );
};
```


## frontend\app\features\abstractions\components\event-condition-editor.tsx

```tsx
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { AbstractEventCondition, EntityAbstraction, AbstractState } from "../types";
import { Scope, BooleanOperator, ValueMode } from "shared";

const NONE_VALUE = "__none__";

interface EventConditionEditorProps {
  condition?: AbstractEventCondition;
  abstractions: EntityAbstraction[];
  currentStates: AbstractState[];
  currentAbstractionName?: string;
  effectiveTargetAbstraction?: string;
  onChange: (condition: AbstractEventCondition | undefined) => void;
  getStatesForAbstraction: (
    abstractionName?: string,
    scope?: "self" | "target"
  ) => { value: string; name: string; label: string }[];
}

export const EventConditionEditor: React.FC<EventConditionEditorProps> = ({
  condition,
  abstractions,
  currentStates,
  currentAbstractionName,
  effectiveTargetAbstraction,
  onChange,
  getStatesForAbstraction,
}) => {
  const updateCondition = (updates: Partial<AbstractEventCondition>) => {
    const newCondition: AbstractEventCondition = {
      entityScope: condition?.entityScope ?? Scope.Self,
      operator: condition?.operator ?? BooleanOperator.MoreOrEqual,
      valueMode: condition?.valueMode ?? ValueMode.Literal,
      ...updates,
    };
    onChange(newCondition);
  };

  return (
    <div className="border rounded-lg p-3 space-y-3 bg-muted/20">
      <div className="flex items-center justify-between">
        <Label className="font-semibold">Условие (опционально)</Label>
        <input
          type="checkbox"
          checked={!!condition}
          onChange={(e) => {
            if (e.target.checked) {
              onChange({
                entityScope: Scope.Self,
                operator: BooleanOperator.MoreOrEqual,
                valueMode: ValueMode.Literal,
                literalValue: 0,
              });
            } else {
              onChange(undefined);
            }
          }}
        />
      </div>

      {condition && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Область проверки</Label>
              <Select
                value={condition.entityScope ?? Scope.Self}
                onValueChange={(val: Scope) =>
                  updateCondition({ entityScope: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {Object.values(Scope).map((scope) => (
                    <SelectItem
                      key={"condition-entity-" + scope}
                      value={scope}
                    >
                      {scope}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Состояние для проверки</Label>
              <Select
                value={condition.stateId ?? NONE_VALUE}
                onValueChange={(val) =>
                  updateCondition({
                    stateId: val === NONE_VALUE ? undefined : val,
                  })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите состояние" />
                </SelectTrigger>
                <SelectContent className="w-full">
                  <SelectItem value={NONE_VALUE}>
                    — Не выбрано —
                  </SelectItem>
                  {getStatesForAbstraction(
                    condition.entityScope === "target"
                      ? (effectiveTargetAbstraction ??
                          currentAbstractionName)
                      : currentAbstractionName,
                    condition.entityScope,
                  ).map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Оператор</Label>
              <Select
                value={
                  condition.operator ?? BooleanOperator.MoreOrEqual
                }
                onValueChange={(val: BooleanOperator) =>
                  updateCondition({ operator: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {Object.values(BooleanOperator).map((op) => (
                    <SelectItem key={op} value={op}>
                      {op}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Значение из</Label>
              <Select
                value={condition.valueMode ?? ValueMode.Literal}
                onValueChange={(val: ValueMode) =>
                  updateCondition({ valueMode: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="w-full">
                  {Object.values(ValueMode).map((mode) => (
                    <SelectItem
                      key={"condition-value-" + mode}
                      value={mode}
                    >
                      {mode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {condition.valueMode === ValueMode.Literal ? (
            <div>
              <Label className="text-xs">Значение</Label>
              <Input
                type="number"
                value={condition.literalValue ?? 0}
                onChange={(e) =>
                  updateCondition({
                    literalValue: Number(e.target.value),
                  })
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Область значения</Label>
                <Select
                  value={condition.valueStateScope ?? Scope.Self}
                  onValueChange={(val: Scope) =>
                    updateCondition({ valueStateScope: val })
                  }
                >
                  <SelectTrigger className="w-full px-1 py-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    {Object.values(Scope).map((scope) => (
                      <SelectItem
                        key={"condition-value-" + scope}
                        value={scope}
                      >
                        {scope === Scope.Self ? "Self" : "Target"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Состояние значения</Label>
                <Select
                  value={condition.valueStateId ?? NONE_VALUE}
                  onValueChange={(val) =>
                    updateCondition({
                      valueStateId: val === NONE_VALUE ? undefined : val,
                    })
                  }
                >
                  <SelectTrigger className="w-full px-1 py-1">
                    <SelectValue placeholder="Выберите состояние" />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectItem value={NONE_VALUE}>
                      — Не выбрано —
                    </SelectItem>
                    {getStatesForAbstraction(
                      condition.valueStateScope === "target"
                        ? (effectiveTargetAbstraction ??
                            currentAbstractionName)
                        : currentAbstractionName,
                      condition.valueStateScope || "self",
                    ).map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
```


## frontend\app\features\abstractions\components\event-editor.tsx

```tsx
import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, PlusCircle } from "lucide-react";
import {
  AbstractEvent,
  AbstractEventEffect,
  EntityAbstraction,
  AbstractEventCondition,
  AbstractState,
} from "../types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { nanoid } from "nanoid/non-secure";
import {
  AbstractStateType,
  Operator,
  Scope,
  ValueMode,
} from "shared";
import { EventConditionEditor } from "./event-condition-editor";
import { EventEffectItem } from "./event-effect-item";

const SELF_VALUE = "__self__";

interface EventEditorProps {
  event: AbstractEvent;
  abstractions: EntityAbstraction[];
  currentStates: AbstractState[];
  onChange: (updates: Partial<AbstractEvent>) => void;
  onRemove: () => void;
  currentAbstractionName?: string;
}

export const EventEditor: React.FC<EventEditorProps> = ({
  event,
  abstractions,
  currentStates,
  onChange,
  onRemove,
  currentAbstractionName,
}) => {
  const addEffect = () => {
    const newEffect: AbstractEventEffect = {
      id: nanoid(),
      targetStateScope: Scope.Self,
      operator: Operator.Plus,
      valueMode: ValueMode.Literal,
      literalValue: 0,
      probabilistic: false,
      probability: 0.5,
    };
    onChange({ effects: [...event.effects, newEffect] });
  };

  const updateEffect = (id: string, updates: Partial<AbstractEventEffect>) => {
    onChange({
      effects: event.effects.map((eff) =>
        eff.id === id ? { ...eff, ...updates } : eff,
      ),
    });
  };

  const removeEffect = (id: string) => {
    onChange({ effects: event.effects.filter((eff) => eff.id !== id) });
  };

  const updateCondition = (condition: AbstractEventCondition | undefined) => {
    onChange({ condition });
  };

  const getStatesForAbstraction = (
    abstractionName?: string,
    scope?: "self" | "target",
  ) => {
    if (!abstractionName) return [];
    let statesList: AbstractState[] = [];
    if (abstractionName === currentAbstractionName) {
      statesList = currentStates;
    } else {
      const abs = abstractions.find((a) => a.name === abstractionName);
      statesList = abs?.states ?? [];
    }
    const prefix = scope === "self" ? "SELF" : "TARGET";
    return statesList.map((s) => ({
      value: s.id,
      name: s.name,
      label: `[${prefix}] ${s.name}`,
    }));
  };

  const getStateType = (
    abstractionName: string | undefined,
    stateName: string | undefined,
  ): AbstractStateType | null => {
    if (!stateName) return null;
    let targetAbstraction: EntityAbstraction | undefined;
    if (!abstractionName) {
      targetAbstraction = {
        id: "",
        name: currentAbstractionName || "",
        states: currentStates,
        events: [],
        description: "",
        createdAt: 0,
        updatedAt: 0,
      };
    } else {
      targetAbstraction = abstractions.find(
        (a) => a.name === abstractionName,
      );
    }
    const state = targetAbstraction?.states.find(
      (s) => s.name === stateName,
    );
    return state?.type ?? null;
  };

  const targetAbstractionValue = event.targetAbstractionName ?? SELF_VALUE;
  const effectiveTargetAbstraction =
    targetAbstractionValue === SELF_VALUE ? undefined : targetAbstractionValue;

  const eventTitle = event.name?.trim() ? event.name : "Новое событие";

  return (
    <Accordion type="single" collapsible className="border rounded-lg">
      <AccordionItem value={event.id} className="border-0">
        <div className="flex items-center pr-2 justify-between">
          <AccordionTrigger className="flex-1 px-4 py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{eventTitle}</span>
              {event.effects.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  ({event.effects.length} эф.)
                </span>
              )}
            </div>
          </AccordionTrigger>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={onRemove}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <AccordionContent className="px-4 pb-4 pt-0 space-y-4">
          {/* Название события */}
          <div>
            <Label>Название события</Label>
            <Input
              value={event.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="например, Attack, Heal"
            />
          </div>

          {/* Глобальная целевая абстракция */}
          <div className="border rounded-lg p-3 space-y-3 bg-muted/10">
            <Label className="font-semibold">Целевая абстракция</Label>
            <Select
              value={targetAbstractionValue}
              onValueChange={(val) =>
                onChange({
                  targetAbstractionName: val === SELF_VALUE ? undefined : val,
                })
              }
            >
              <SelectTrigger className="w-full px-1 py-1">
                <SelectValue placeholder="Выберите абстракцию" />
              </SelectTrigger>
              <SelectContent className="w-full">
                <SelectItem value={SELF_VALUE}>
                  (Своя сущность - Self)
                </SelectItem>
                {abstractions.map((a) => (
                  <SelectItem key={a.id} value={a.name}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Если выбрана абстракция, событие будет влиять на экземпляр этой
              абстракции. Если не выбрано — событие влияет на свою сущность
              (Self).
            </p>
          </div>

          {/* Триггер другого события */}
          <div className="border rounded-lg p-3 space-y-3 bg-muted/10">
            <div className="flex items-center justify-between">
              <Label className="font-semibold">Вызвать другое событие</Label>
              <input
                type="checkbox"
                checked={event.hasTrigger === true}
                onChange={(e) => {
                  if (e.target.checked) {
                    onChange({
                      hasTrigger: true,
                      triggerEventScope: Scope.Self,
                      triggerEventName: undefined,
                    });
                  } else {
                    onChange({
                      hasTrigger: false,
                      triggerEventScope: undefined,
                      triggerEventName: undefined,
                    });
                  }
                }}
              />
            </div>

            {event.hasTrigger && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Область</Label>
                    <Select
                      value={event.triggerEventScope ?? Scope.Self}
                      onValueChange={(val: Scope) => onChange({ triggerEventScope: val })}
                    >
                      <SelectTrigger className="w-full px-1 py-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={Scope.Self}>Self</SelectItem>
                        <SelectItem value={Scope.Target}>Target</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Событие</Label>
                    <Select
                      value={event.triggerEventName ?? ""}
                      onValueChange={(val) => onChange({ triggerEventName: val || undefined })}
                    >
                      <SelectTrigger className="w-full px-1 py-1">
                        <SelectValue placeholder="Выберите событие" />
                      </SelectTrigger>
                      <SelectContent>
                        {(event.triggerEventScope === Scope.Self || !event.triggerEventScope) && (
                          (currentAbstractionName ? abstractions.find(a => a.name === currentAbstractionName)?.events ?? [] : [])
                            .filter(ev => ev.id !== event.id)
                            .map(ev => (
                              <SelectItem key={ev.id} value={ev.name}>{ev.name}</SelectItem>
                            ))
                        )}
                        {event.triggerEventScope === Scope.Target && effectiveTargetAbstraction && (
                          abstractions.find(a => a.name === effectiveTargetAbstraction)?.events.map(ev => (
                            <SelectItem key={ev.id} value={ev.name}>{ev.name}</SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Условие (опционально) */}
          <EventConditionEditor
            condition={event.condition}
            abstractions={abstractions}
            currentStates={currentStates}
            currentAbstractionName={currentAbstractionName}
            effectiveTargetAbstraction={effectiveTargetAbstraction}
            onChange={updateCondition}
            getStatesForAbstraction={getStatesForAbstraction}
          />

          {/* Эффекты */}
          <div>
            <Label>Эффекты</Label>
            <div className="space-y-3 mt-2">
              {event.effects.map((eff) => (
                <EventEffectItem
                  key={eff.id}
                  effect={eff}
                  abstractions={abstractions}
                  currentStates={currentStates}
                  currentAbstractionName={currentAbstractionName}
                  effectiveTargetAbstraction={effectiveTargetAbstraction}
                  updateEffect={updateEffect}
                  removeEffect={removeEffect}
                  getStatesForAbstraction={getStatesForAbstraction}
                  getStateType={getStateType}
                />
              ))}
              <Button variant="outline" size="sm" onClick={addEffect}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Добавить эффект
              </Button>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
```


## frontend\app\features\abstractions\components\event-effect-item.tsx

```tsx
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { AbstractEventEffect, EntityAbstraction, AbstractState } from "../types";
import { Scope, ValueMode, Operator, AbstractStateType } from "shared";

const NONE_VALUE = "__none__";

interface EventEffectItemProps {
  effect: AbstractEventEffect;
  abstractions: EntityAbstraction[];
  currentStates: AbstractState[];
  currentAbstractionName?: string;
  effectiveTargetAbstraction?: string;
  updateEffect: (id: string, updates: Partial<AbstractEventEffect>) => void;
  removeEffect: (id: string) => void;
  getStatesForAbstraction: (
    abstractionName?: string,
    scope?: "self" | "target"
  ) => { value: string; name: string; label: string }[];
  getStateType: (
    abstractionName: string | undefined,
    stateName: string | undefined
  ) => AbstractStateType | null;
}

export const EventEffectItem: React.FC<EventEffectItemProps> = ({
  effect,
  abstractions,
  currentStates,
  currentAbstractionName,
  effectiveTargetAbstraction,
  updateEffect,
  removeEffect,
  getStatesForAbstraction,
  getStateType,
}) => {
  const statesForAbstraction = getStatesForAbstraction(
    effect.targetStateScope === "target"
      ? (effectiveTargetAbstraction ?? currentAbstractionName)
      : currentAbstractionName,
    effect.targetStateScope ?? "self"
  );

  const statesForValue = getStatesForAbstraction(
    effect.valueStateScope === "target"
      ? (effectiveTargetAbstraction ?? currentAbstractionName)
      : currentAbstractionName,
    effect.valueStateScope || "self"
  );

  const stateType = getStateType(
    effectiveTargetAbstraction,
    effect.targetStateName
  );

  return (
    <div className="border rounded-lg p-3 space-y-3 bg-muted/10">
      {/* Первый ряд: целевое состояние */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Область целевого состояния</Label>
          <Select
            value={effect.targetStateScope ?? Scope.Self}
            onValueChange={(val: Scope) =>
              updateEffect(effect.id, { targetStateScope: val })
            }
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Scope).map((scope) => (
                <SelectItem key={"target" + scope} value={scope}>
                  {scope === Scope.Self ? "Self" : "Target"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Целевое состояние</Label>
          <Select
            value={effect.targetStateName ?? NONE_VALUE}
            onValueChange={(val) => {
              const v = val === NONE_VALUE ? undefined : val;
              const selectedId = statesForAbstraction.find(
                (s) => s.name === v
              )?.value;
              console.log("Selected target state for effect:", {
                effId: effect.id,
                name: v,
                id: selectedId,
              });
              updateEffect(effect.id, {
                targetStateId: selectedId,
                targetStateName: v,
              });
            }}
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue placeholder="Выберите состояние" />
            </SelectTrigger>
            <SelectContent className="w-full">
              <SelectItem value={NONE_VALUE}>— Не выбрано —</SelectItem>
              {statesForAbstraction.map((s) => (
                <SelectItem key={s.value} value={s.name}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Второй ряд: оператор и значение из */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Оператор</Label>
          <Select
            value={effect.operator}
            onValueChange={(val: Operator) =>
              updateEffect(effect.id, { operator: val })
            }
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="w-full">
              {stateType === AbstractStateType.List &&
                Object.values(Operator)
                  .filter(
                    (op) =>
                      op !== Operator.Plus &&
                      op !== Operator.Minus &&
                      op !== Operator.Set
                  )
                  .map((op) => (
                    <SelectItem key={op} value={op}>
                      {op}
                    </SelectItem>
                  ))}
              {stateType === AbstractStateType.Enum && (
                <SelectItem key={Operator.Set} value={Operator.Set}>
                  {Operator.Set}
                </SelectItem>
              )}
              {stateType === AbstractStateType.Int &&
                Object.values(Operator)
                  .filter(
                    (op) => op === Operator.Plus || op === Operator.Minus
                  )
                  .map((op) => (
                    <SelectItem key={op} value={op}>
                      {op}
                    </SelectItem>
                  ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Значение из</Label>
          <Select
            value={effect.valueMode}
            onValueChange={(val: ValueMode) =>
              updateEffect(effect.id, {
                valueMode: val,
                literalValue:
                  val === ValueMode.Literal ? effect.literalValue ?? 0 : undefined,
              })
            }
          >
            <SelectTrigger className="w-full px-1 py-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="w-full">
              {Object.values(ValueMode).map((mode) => (
                <SelectItem key={"value" + mode} value={mode}>
                  {mode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Третий ряд: в зависимости от valueMode */}
      {effect.valueMode === ValueMode.Literal && (
        <div>
          <Label className="text-xs">Величина</Label>
          <Input
            type="number"
            value={effect.literalValue ?? 0}
            onChange={(e) =>
              updateEffect(effect.id, {
                literalValue: Number(e.target.value),
              })
            }
          />
        </div>
      )}
      {effect.valueMode === ValueMode.State && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Область</Label>
            <Select
              value={effect.valueStateScope ?? Scope.Self}
              onValueChange={(val: Scope) =>
                updateEffect(effect.id, { valueStateScope: val })
              }
            >
              <SelectTrigger className="w-full px-1 py-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="w-full">
                {Object.values(Scope).map((scope) => (
                  <SelectItem key={"value" + scope} value={scope}>
                    {scope === Scope.Self ? "Self" : "Target"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Состояние значения</Label>
            <Select
              value={effect.valueStateName ?? NONE_VALUE}
              onValueChange={(val) => {
                const v = val === NONE_VALUE ? undefined : val;
                const selectedId = statesForValue.find((s) => s.name === v)?.value;
                console.log("Selected value state for effect:", {
                  effId: effect.id,
                  name: v,
                  id: selectedId,
                });
                updateEffect(effect.id, {
                  valueStateId: selectedId,
                  valueStateName: v,
                });
              }}
            >
              <SelectTrigger className="w-full px-1 py-1">
                <SelectValue placeholder="Выберите состояние" />
              </SelectTrigger>
              <SelectContent className="w-full">
                <SelectItem value={NONE_VALUE}>— Не выбрано —</SelectItem>
                {statesForValue.map((s) => (
                  <SelectItem key={s.value} value={s.name}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
      {effect.valueMode === ValueMode.StateWithOperation && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Область значения</Label>
              <Select
                value={effect.valueStateScope ?? Scope.Self}
                onValueChange={(val: Scope) =>
                  updateEffect(effect.id, { valueStateScope: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите область" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(Scope).map((scope) => (
                    <SelectItem key={scope} value={scope}>
                      {scope === Scope.Self ? "Self" : "Target"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Состояние значения</Label>
              <Select
                value={effect.valueStateName ?? NONE_VALUE}
                onValueChange={(val) => {
                  const v = val === NONE_VALUE ? undefined : val;
                  const selectedId = statesForValue.find((s) => s.name === v)?.value;
                  updateEffect(effect.id, {
                    valueStateId: selectedId,
                    valueStateName: v,
                  });
                }}
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите состояние" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>— Не выбрано —</SelectItem>
                  {statesForValue.map((s) => (
                    <SelectItem key={s.value} value={s.name}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Операция над источником</Label>
              <Select
                value={effect.valueOperation ?? Operator.Pop}
                onValueChange={(val: Operator) =>
                  updateEffect(effect.id, { valueOperation: val })
                }
              >
                <SelectTrigger className="w-full px-1 py-1">
                  <SelectValue placeholder="Выберите операцию" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(Operator)
                    .filter(
                      (op) =>
                        op !== Operator.Set &&
                        op !== Operator.Plus &&
                        op !== Operator.Minus
                    )
                    .map((op) => (
                      <SelectItem key={op} value={op}>
                        {op}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {effect.valueOperation === Operator.RemoveAt && (
              <div>
                <Label className="text-xs">Индекс</Label>
                <Input
                  type="number"
                  value={effect.valueOperationParam ?? 0}
                  onChange={(e) =>
                    updateEffect(effect.id, {
                      valueOperationParam: Number(e.target.value),
                    })
                  }
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Блок вероятностного эффекта */}
      <div className="flex items-center justify-between gap-4 border-t pt-3">
        <div className="flex items-center gap-2">
          <Switch
            checked={effect.probabilistic ?? false}
            onCheckedChange={(checked) =>
              updateEffect(effect.id, { probabilistic: checked })
            }
          />
          <Label className="text-xs">Вероятностный эффект</Label>
        </div>
        {effect.probabilistic && (
          <div className="flex items-center gap-2">
            <Label className="text-xs">Вероятность (0-1):</Label>
            <Input
              type="number"
              step={0.01}
              min={0}
              max={1}
              value={effect.probability ?? 0.5}
              onChange={(e) =>
                updateEffect(effect.id, {
                  probability: parseFloat(e.target.value) || 0,
                })
              }
              className="w-24 h-7"
            />
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => removeEffect(effect.id)}
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Удалить эффект
        </Button>
      </div>
    </div>
  );
};
```


## frontend\app\features\abstractions\components\event-list.tsx

```tsx
import React from "react";
import { AbstractEvent, AbstractState, EntityAbstraction } from "../types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { EventEditor } from "./event-editor";

interface EventListProps {
  events: AbstractEvent[];
  availableAbstractions: EntityAbstraction[];
  states: AbstractState[];
  abstractionName: string;
  onAddEvent: () => void;
  onUpdateEvent: (id: string, updates: Partial<AbstractEvent>) => void;
  onRemoveEvent: (id: string) => void;
}

export const EventList: React.FC<EventListProps> = ({
  events,
  availableAbstractions,
  states,
  abstractionName,
  onAddEvent,
  onUpdateEvent,
  onRemoveEvent,
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle>События</CardTitle>
          <CardDescription>Управление событиями абстракции</CardDescription>
        </div>
        <Button onClick={onAddEvent} size="sm" variant="outline">
          <PlusCircle className="mr-2 h-4 w-4" />
          Добавить событие
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {events.length === 0 && (
          <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            Нет событий. Нажмите «Добавить событие».
          </div>
        )}
        {events.map((event) => (
          <EventEditor
            key={event.id}
            event={event}
            abstractions={availableAbstractions}
            currentStates={states}
            onChange={(updates) => onUpdateEvent(event.id, updates)}
            onRemove={() => onRemoveEvent(event.id)}
            currentAbstractionName={abstractionName}
          />
        ))}
      </CardContent>
    </Card>
  );
};
```


## frontend\app\features\abstractions\components\state-editor.tsx

```tsx
import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { AbstractState, EntityAbstraction } from '../types';
import { useStore } from '@/app/store/store';
import { AbstractStateType } from "shared";

interface StateEditorProps {
  state: AbstractState;
  abstractions: EntityAbstraction[]; // Список доступных абстракций для выбора типа элементов списка
  onChange: (updates: Partial<AbstractState>) => void;
  onRemove: () => void;
  currentAbstractionName?: string;
}

export const StateEditor: React.FC<StateEditorProps> = ({ state, abstractions, onChange, onRemove, currentAbstractionName }) => {
  const title = state.name?.trim() ? state.name : "Новое состояние";

  return (
    <Accordion type="single" collapsible className="border rounded-lg">
      <AccordionItem value={state.id} className="border-0">
        <div className="flex items-center pr-2 justify-between">
          <AccordionTrigger className="flex-1 px-4 py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{title}</span>
              <span className="text-xs text-muted-foreground">({state.type})</span>
            </div>
          </AccordionTrigger>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <AccordionContent className="px-4 pb-4 pt-0 space-y-4">
          {/* Название состояния */}
          <div>
            <Label>Название состояния</Label>
            <Input 
              value={state.name} 
              onChange={(e) => onChange({ name: e.target.value })} 
              placeholder="например, HP, Mana"
            />
          </div>

          {/* Тип */}
          <div>
            <Label>Тип</Label>
            <Select value={state.type} onValueChange={(val: AbstractStateType) => onChange({ type: val })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="int">Целое число</SelectItem>
                <SelectItem value="enum">Перечисление</SelectItem>
                <SelectItem value="list">Список</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Поля в зависимости от типа */}
          {state.type === 'int' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Мин.</Label>
                <Input
                  type="number"
                  value={state.range?.[0] ?? 0}
                  onChange={(e) => onChange({ range: [Number(e.target.value), state.range?.[1] ?? 100] })}
                />
              </div>
              <div>
                <Label>Макс.</Label>
                <Input
                  type="number"
                  value={state.range?.[1] ?? 100}
                  onChange={(e) => onChange({ range: [state.range?.[0] ?? 0, Number(e.target.value)] })}
                />
              </div>
            </div>
          )}

          {state.type === 'enum' && (
            <div>
              <Label>Значения (через запятую)</Label>
              <Input
                value={state.enumValues?.join(', ') ?? ''}
                onChange={(e) => onChange({ enumValues: e.target.value.split(',').map((s) => s.trim()) })}
                placeholder="например, Fire, Water, Earth"
              />
            </div>
          )}

          {state.type === 'list' && (
            <>
              <div>
                <Label>Тип элементов (абстракция)</Label>
                <Select
                  value={state.listType ?? ''}
                  onValueChange={(val) => onChange({ listType: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите абстракцию" />
                  </SelectTrigger>
                  <SelectContent>
                    {abstractions.map((a) => (
                      <SelectItem key={a.id} value={a.name}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Макс. элементов</Label>
                <Input
                  type="number"
                  value={state.maxItems ?? 5}
                  onChange={(e) => onChange({ maxItems: Number(e.target.value) })}
                />
              </div>
            </>
          )}

          {/* Начальное значение */}
          <div>
            <Label>Начальное значение</Label>
            <Input
              type="number"
              value={state.initialValue ?? 0}
              onChange={(e) => onChange({ initialValue: Number(e.target.value) })}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
```


## frontend\app\features\abstractions\components\state-list.tsx

```tsx
import React from "react";
import { AbstractState, EntityAbstraction } from "../types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { StateEditor } from "./state-editor";

interface StateListProps {
  states: AbstractState[];
  availableAbstractions: EntityAbstraction[];
  abstractionName: string;
  onAddState: () => void;
  onUpdateState: (id: string, updates: Partial<AbstractState>) => void;
  onRemoveState: (id: string) => void;
}

export const StateList: React.FC<StateListProps> = ({
  states,
  availableAbstractions,
  abstractionName,
  onAddState,
  onUpdateState,
  onRemoveState,
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle>Состояния</CardTitle>
          <CardDescription>Управление состояниями абстракции</CardDescription>
        </div>
        <Button onClick={onAddState} size="sm" variant="outline">
          <PlusCircle className="mr-2 h-4 w-4" />
          Добавить состояние
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {states.length === 0 && (
          <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            Нет состояний. Нажмите «Добавить состояние».
          </div>
        )}
        {states.map((state) => (
          <StateEditor
            key={state.id}
            state={state}
            abstractions={availableAbstractions}
            onChange={(updates) => onUpdateState(state.id, updates)}
            onRemove={() => onRemoveState(state.id)}
            currentAbstractionName={abstractionName}
          />
        ))}
      </CardContent>
    </Card>
  );
};
```


## frontend\app\features\abstractions\factories\edge.factory.ts

```ts
import { Operator } from "shared";
import { nanoid } from "nanoid/non-secure";

interface CreateEdgeParams {
  source: string;
  target: string;
  edgeBlock: string;
  edgeSubtype?: string;
  operator?: Operator; // Добавляем оператор для стилизации ребра
  probabilityValue?: number; // Добавили поддержку вероятности
}

export const createEdge = ({
  source,
  target,
  edgeBlock,
  edgeSubtype = "default",
  operator,
  probabilityValue,
}: CreateEdgeParams) => {
  return {
    id: nanoid(),
    source,
    target,
    type: "positionable-edge",
    style:
      operator != null
        ? {
            stroke: operator === Operator.Plus ? "#000" : "#00f",
            strokeWidth: 2,
          }
        : undefined,
    data: {
      edgeBlock,
      edgeSubtype,
      type: "bezier",
      positionHandlers: [],
      toBeDeleted: false,
      ...(probabilityValue !== undefined ? { probabilityValue } : {}),
    },
  };
};
```


## frontend\app\features\abstractions\factories\node-factories.ts

```ts
import { nanoid } from "nanoid/non-secure";
import { StructType } from "shared";
import { EntityAbstraction, AbstractEvent } from "../types";

export const createEntityNode = (
  abstraction: EntityAbstraction,
  entityNodeId: string,
  position: { x: number; y: number },
) => ({
  id: entityNodeId,
  type: "entityNode",
  position,
  data: {
    struct: StructType.Entity,
    name: abstraction.name,
    label: abstraction.name,
    expanded: true,
    templateId: abstraction.id,
    concreteBindings: {
      states: {},
      events: {},
    },
  },
});

export const createStateNodes = (
  abstraction: EntityAbstraction,
  entityNodeId: string,
) => {
  return abstraction.states.map((state, idx) => ({
    id: nanoid(),
    type: "poolNode",
    position: {
      x: (idx % 3) * 100,
      y: Math.floor(idx / 3) * 80,
    },
    parentId: entityNodeId,
    extent: "parent" as const,
    data: {
      struct: StructType.Pool,
      name: state.name,
      label: "0",
      type: state.type,
      range: state.range,
      enumValues: state.enumValues,
      listType: state.listType,
      maxItems: state.maxItems,
      initialValue: state.initialValue ?? 0,
      value: state.initialValue ?? 0,
      sendAmount: undefined,
      const: false,
      abstractStateId: state.id,
      concreteTargetPoolId: null,
    },
  }));
};

export const createStateIdMap = (
  abstraction: EntityAbstraction,
  stateNodes: Array<{ id: string }>,
) => {
  return abstraction.states.reduce<Record<string, string>>(
    (acc, state, idx) => {
      acc[state.id] = stateNodes[idx].id;
      return acc;
    },
    {},
  );
};

export const createSourceNode = (
  entityNodeId: string,
  name: string,
  sourceId: string,
) => ({
  id: sourceId,
  type: "sourceNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Source,
    name: name,
    label: name,
    generationRate: 1,
    distributionType: "deterministic",
    triggerEvent: "",
  },
});

export const createTriggerNode = (
  entityNodeId: string,
  name: string,
  triggerEvent: string,
  id: string = nanoid(),
) => ({
  id,
  type: "triggerNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Trigger,
    name,
    label: name,
    triggerEvent,
  },
});

export const createConsumerNode = (
  entityNodeId: string,
  amount: number,
) => ({
  id: nanoid(),
  type: "consumerNode",
  position: {
    x: 200 + Math.random() * 50,
    y: 150 + Math.random() * 50,
  },
  parentId: entityNodeId,
  extent: "parent" as const,
  data: {
    struct: StructType.Consumer,
    consumptionAmount: amount,
  },
});
```


## frontend\app\features\abstractions\factories\reference-node.factory.ts

```ts
import { Node } from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";

import {
  CreateReferenceNodeResult,
} from "../types/instantiation.types";
import { Operator } from "shared";

interface StateNode {
  id: string;
  data: {
    name: string;
    label: string;
    abstractStateId: string;
    [key: string]: unknown;
  };
}

interface CreateReferenceNodeParams {
  entityNodeId: string;
  sourceId: string;
  operator: '+' | '-';
  stateScope: string;
  stateId?: string | null;
  stateName?: string;
  expectedAbstractionName?: string;
  stateNodes: StateNode[];
  stateIdMap: Record<string, string>;
}

export const createReferenceNode = ({
  entityNodeId,
  sourceId,
  operator,
  stateScope,
  stateId,
  stateName,
  expectedAbstractionName,
  stateNodes,
  stateIdMap,
}: CreateReferenceNodeParams): CreateReferenceNodeResult | null => {
  const refNodeId = nanoid();

  if (stateScope === "self") {
    const stateIdCorr = stateId ? stateId : stateNodes.find((n) => n.data.name === stateName)?.data?.abstractStateId;
    console.log("Creating reference node with self scope:", {
      stateIdMap,
      stateId,
      stateName,
      stateIdCorr,
    });
    if (!stateIdCorr || !stateIdMap[stateIdCorr]) {
      return null;
    }

    const targetPoolId = stateIdMap[stateIdCorr];

    const targetPoolNode = stateNodes.find(
      (n) => n.id === targetPoolId,
    );

    if (!targetPoolNode) {
      return null;
    }

    return {
      referenceNode: {
        id: refNodeId,
        type: "referenceNode",
        position: {
          x: 250 + Math.random() * 50,
          y: 150 + Math.random() * 50,
        },
        parentId: entityNodeId,
        extent: "parent" as const,
        data: {
          targetNodeId: targetPoolId,
          targetNodeName: targetPoolNode.data.name,
          label: targetPoolNode.data.label,
          name: `ref_SELF.${targetPoolNode.data.name}`,
          pending: false,
        },
      } as Node,
    };
  }

  const referenceNode: Node = {
    id: refNodeId,
    type: "referenceNode",
    position: {
      x: 250 + Math.random() * 50,
      y: 150 + Math.random() * 50,
    },
    parentId: entityNodeId,
    extent: "parent" as const,
    data: {
      targetNodeId: null,
      targetNodeName: `pending_${expectedAbstractionName}`,
      label: `? → ${expectedAbstractionName}`,
      name: `pending_${expectedAbstractionName}`,
      pending: true,
      expectedAbstractionName,
      expectedStateName: stateName,
      operator,
    },
  };

  return {
    referenceNode,
    pendingReference: {
      sourceId,
      referenceNodeId: refNodeId,
      operator: operator as Operator,
      expectedAbstractionName: expectedAbstractionName ?? "",
      expectedStateName: stateName ?? "",
    },
  };
};
```


## frontend\app\features\abstractions\hooks\use-abstraction-instantiation.ts

```ts
import { useCallback } from "react";
import { useReactFlow, XYPosition } from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";

import { useStore } from "@/app/store/store";

import {
  createEntityNode,
  createStateIdMap,
  createStateNodes,
} from "../factories/node-factories";

import { GraphInstantiationBuilder } from "../services/graph-instantiation-builder";
import { buildEventGraph } from "../services/build-event-graph";

export const useAbstractionInstantiation = () => {
  const abstractions = useStore((state) => state.abstractions);
  const addNodes = useStore((state) => state.addNodes);
  const addEdge = useStore((state) => state.addEdge);
  const updateNodeData = useStore((state) => state.updateNodeData);

  const { screenToFlowPosition } =
    useReactFlow();

  const instantiateAbstraction =
    useCallback(
      async (
        abstractionId: string,
        screenPosition: XYPosition,
      ) => {
        const abstraction =
          abstractions.find(
            (a) => a.id === abstractionId,
          );

        if (!abstraction) {
          return;
        }

        const builder =
          new GraphInstantiationBuilder();

        const entityNodeId = nanoid();

        const flowPosition =
          screenToFlowPosition(
            screenPosition,
          );

        const entityNode =
          createEntityNode(
            abstraction,
            entityNodeId,
            flowPosition,
          );

        const stateNodes =
          createStateNodes(
            abstraction,
            entityNodeId,
          );

        const stateIdMap =
          createStateIdMap(
            abstraction,
            stateNodes,
          );

        builder.addNode(entityNode);
        builder.addNodes(stateNodes);

        for (const event of abstraction.events) {
          buildEventGraph({
            event,
            entityNodeId,
            stateNodes,
            stateIdMap,
            builder,
          });
        }

        const graph = builder.build();

        addNodes(graph.nodes);

        graph.edges.forEach(addEdge);

        if (
          graph.pendingReferences.length > 0
        ) {
          updateNodeData(entityNodeId, {
            pendingEventReferences:
              graph.pendingReferences,
          });
        }
      },
      [
        abstractions,
        addNodes,
        addEdge,
        updateNodeData,
        screenToFlowPosition,
      ],
    );

  return {
    instantiateAbstraction,
  };
};
```


## frontend\app\features\abstractions\services\build-event-graph.ts

```ts
import { nanoid } from "nanoid/non-secure";

import { createReferenceNode } from "../factories/reference-node.factory";
import { createSourceNode, createTriggerNode } from "../factories/node-factories";
import { createEdge } from "../factories/edge.factory";

import { operatorStrategies } from "./event-operator-strategies";
import { AbstractEvent } from "../types";
import { StructType } from "shared";
import { GraphInstantiationBuilder } from "./graph-instantiation-builder";
import { EdgeBlock, EdgeSubtype, Scope } from "shared";

interface BuildEventGraphParams {
  event: AbstractEvent;
  entityNodeId: string;
  stateNodes: {
    id: string;
    type: string;
    position: {
      x: number;
      y: number;
    };
    parentId: string;
    extent: "parent";
    data: {
      struct: StructType;
      name: string;
      label: string;
      type: "list" | "int" | "enum";
      range?: [number, number];
      enumValues?: string[];
      listType?: string;
      maxItems?: number;
      initialValue: number;
      value: number;
      sendAmount?: number;
      const: boolean;
      abstractStateId: string;
      concreteTargetPoolId: null;
    };
  }[];
  stateIdMap?: Record<string, string>;
  builder?: GraphInstantiationBuilder;
}

export const buildEventGraph = ({
  event,
  entityNodeId,
  stateNodes,
  stateIdMap,
  builder,
}: BuildEventGraphParams) => {
  // Если у события нет эффектов, нам нечего строить
  if (!event.effects || event.effects.length === 0 || !builder) {
    return;
  }

  // 1. Создаем Главный Source Node (стартер всего события)
  const mainSourceId = nanoid();
  const mainSourceNode = createSourceNode(
    entityNodeId,
    event.name,
    mainSourceId
  );

  builder.addNode(mainSourceNode);
  event.effects.forEach((effect, index) => {
    console.log(`Processing effect ${index + 1} for event "${event.name}":`, { effect });
    // Уникальный идентификатор триггера для связки Trigger Node -> Effect Source Node
    const effectTriggerEventName = `${effect.targetStateScope}.${effect.targetStateName} ${effect.operator} ${effect.valueMode === "literal" ? effect.literalValue : `${effect.valueStateScope ?? Scope.Self}.${effect.valueStateName}`}`;

    //--- Создаем id для всех узлов субграфа
    const triggerNodeId = nanoid();
    const effectSourceId = nanoid();

    // --- А) Создаем Trigger Node ---
    const triggerNode = createTriggerNode(
      entityNodeId,
      `Trigger: ${effectTriggerEventName}`,
      effectSourceId,
      triggerNodeId
    );
    builder.addNode(triggerNode);

    // --- Б) Соединяем Главный Source с Trigger Node ---
    const triggerEdgeSubtype = effect.probabilistic ? EdgeSubtype.Probabilistic : EdgeSubtype.Default;
    builder.addEdge(
      createEdge({
        source: mainSourceId,
        target: triggerNodeId,
        edgeBlock: EdgeBlock.Trigger,
        edgeSubtype: triggerEdgeSubtype,
        probabilityValue: effect.probabilistic ? effect.probability : undefined,
      })
    );

    // --- В) Создаем Source Node конкретно для этого эффекта ---
    
    const effectSourceNode = createSourceNode(
      entityNodeId,
      effectTriggerEventName,
      effectSourceId,
    );
    builder.addNode(effectSourceNode);

    // --- Г) Строим логику применения эффекта к Reference Node пулов ---
    const operator = effect.operator ?? "+";

    const targetResult = createReferenceNode({
      entityNodeId,
      sourceId: effectSourceId, // ВАЖНО: используем source конкретного эффекта
      operator: operator as "+" | "-",
      stateScope: effect.targetStateScope ?? "self",
      stateId: effect.targetStateId,
      stateName: effect.targetStateName,
      expectedAbstractionName: event.targetAbstractionName,
      stateNodes,
      stateIdMap: stateIdMap ?? {},
    });

    if (!targetResult) {
      return; // Цель не найдена, пропускаем этот эффект
    }

    const {
      referenceNode: targetReferenceNode,
      pendingReference: targetPendingReference,
    } = targetResult;

    builder.addNode(targetReferenceNode);

    if (targetPendingReference) {
      builder.addPendingReference(targetPendingReference);
    }

    builder.addEdge(
      createEdge({
        source: effectSourceId, // ВАЖНО: используем source конкретного эффекта
        target: targetReferenceNode.id,
        edgeBlock: operator === "+" ? "resource" : "trigger",
        operator,
      })
    );

    let valueResult = null;
    if (effect.valueMode === "state") {
      console.log("Creating value reference node for effect:", { effect });
      valueResult = createReferenceNode({
        entityNodeId,
        sourceId: effectSourceId, // ВАЖНО: используем source конкретного эффекта
        operator: operator as "+" | "-",
        stateScope: effect.valueStateScope ?? "self",
        stateId: effect.valueStateId,
        stateName: effect.valueStateName,
        expectedAbstractionName: event.targetAbstractionName,
        stateNodes,
        stateIdMap: stateIdMap ?? {},
      });
    }

    const strategy = operatorStrategies[operator as "+" | "-"];

    strategy({
      effect,
      entityNodeId,
      sourceNode: effectSourceNode, // ВАЖНО: передаем source конкретного эффекта для модификаторов
      sourceId: effectSourceId,
      targetReferenceNode,
      valueResult,
      builder,
    });
  });
};
```


## frontend\app\features\abstractions\services\event-operator-strategies.ts

```ts
import { createEdge } from "../factories/edge.factory";
import { createConsumerNode } from "../factories/node-factories";
import { Node } from "@xyflow/react";
import { AbstractEventEffect } from "../types";
import { CreateReferenceNodeResult } from "../types/instantiation.types";
import { GraphInstantiationBuilder } from "./graph-instantiation-builder";

interface PositiveEffectParams {
  effect: AbstractEventEffect;
  sourceNode: Node<{ generationRate?: number; [key: string]: unknown }>;
  sourceId: string;
  valueResult: CreateReferenceNodeResult | null;
  builder: GraphInstantiationBuilder;
}

interface NegativeEffectParams {
  effect: AbstractEventEffect;
  entityNodeId: string;
  targetReferenceNode: Node;
  valueResult: CreateReferenceNodeResult | null;
  builder: GraphInstantiationBuilder;
}

export const handlePositiveEffect = ({
  effect,
  sourceNode,
  sourceId,
  valueResult,
  builder,
}: PositiveEffectParams) => {
  if (effect.literalValue) {
    sourceNode.data.generationRate =
      effect.literalValue;

    return;
  }

  if (!valueResult) {
    return;
  }

  const {
    referenceNode,
    pendingReference,
  } = valueResult;

  builder.addNode(referenceNode);

  if (pendingReference) {
    builder.addPendingReference(
      pendingReference,
    );
  }

  builder.addEdge(
    createEdge({
      source: referenceNode.id,
      target: sourceId,
      edgeBlock: "resource",
      edgeSubtype: "modifier",
    }),
  );
};

export const handleNegativeEffect = ({
  effect,
  entityNodeId,
  targetReferenceNode,
  valueResult,
  builder,
}: NegativeEffectParams) => {
  const consumerNode = createConsumerNode(
    entityNodeId,
    effect.literalValue ?? 1,
  );

  builder.addNode(consumerNode);

  builder.addEdge(
    createEdge({
      source: targetReferenceNode.id,
      target: consumerNode.id,
      edgeBlock: "resource",
    }),
  );

  if (effect.literalValue) {
    return;
  }

  if (!valueResult) {
    return;
  }

  const {
    referenceNode,
    pendingReference,
  } = valueResult;

  builder.addNode(referenceNode);

  if (pendingReference) {
    builder.addPendingReference(
      pendingReference,
    );
  }

  builder.addEdge(
    createEdge({
      source: referenceNode.id,
      target: consumerNode.id,
      edgeBlock: "resource",
      edgeSubtype: "modifier",
    }),
  );
};

export const operatorStrategies = {
  "+": handlePositiveEffect,
  "-": handleNegativeEffect,
};
```


## frontend\app\features\abstractions\services\graph-instantiation-builder.ts

```ts
import { Edge, Node } from "@xyflow/react";
import { PendingReference } from "../types/instantiation.types";

export class GraphInstantiationBuilder {
  private nodes: Node[] = [];
  private edges: Edge[] = [];
  private pendingReferences: PendingReference[] = [];

  addNode(node: Node) {
    this.nodes.push(node);
  }

  addNodes(nodes: Node[]) {
    this.nodes.push(...nodes);
  }

  addEdge(edge: Edge) {
    this.edges.push(edge);
  }

  addPendingReference(ref: PendingReference) {
    this.pendingReferences.push(ref);
  }

  build() {
    return {
      nodes: this.nodes,
      edges: this.edges,
      pendingReferences: this.pendingReferences,
    };
  }
}
```


## frontend\app\features\abstractions\types\instantiation.types.ts

```ts
import { Operator } from "shared";
import { Node } from "@xyflow/react";

export type PendingReference = {
  sourceId: string;
  referenceNodeId: string;
  operator: Operator;
  expectedAbstractionName: string;
  expectedStateName: string;
};

export type CreateReferenceNodeResult = {
  referenceNode: Node;
  pendingReference?: PendingReference;
};
```


## frontend\app\features\abstractions\types.ts

```ts
import { AbstractStateType, BooleanOperator, Operator, Scope, ValueMode } from "shared";

// Типы для описания абстракций сущностей (Entity), состояний и событий
export interface AbstractState {
  id: string;
  name: string;
  type: AbstractStateType;
  range?: [number, number];
  enumValues?: string[];
  listType?: string;         // имя абстракции сущности, если тип 'list'
  maxItems?: number;
  initialValue?: number;
}

// Эффект абстрактного события
export interface AbstractEventEffect {
  id: string;
  targetStateScope: Scope;
  targetStateName?: string;
  targetStateId?: string;    // ID состояния (внутри той же или целевой абстракции)
  operator: Operator;
  valueMode: ValueMode;
  literalValue?: number;
  valueStateScope?: Scope;
  valueStateName?: string;
  valueStateId?: string;
  // Новые поля для вероятностного эффекта
  probabilistic?: boolean;   // включён ли вероятностный режим
  probability?: number;      // вероятность выполнения эффекта (0-1), если probabilistic === true

  valueOperation?: Operator;        // только если valueMode = 'stateWithOperation'
  valueOperationParam?: number;          // для removeAt (индекс)
}

// Условие абстрактного события
export interface AbstractEventCondition {
  entityScope: Scope;
  entityAbstractionName?: string;   // имя абстракции для target
  stateId?: string;                  // ID состояния внутри указанной сущности
  operator: BooleanOperator;
  valueMode: ValueMode;
  literalValue?: number;
  valueStateScope?: Scope;
  valueStateId?: string;
}

export interface AbstractEvent {
  id: string;
  name: string;
  targetAbstractionName?: string;
  condition?: AbstractEventCondition;
  effects: AbstractEventEffect[];
  cooldown?: number;
  hasTrigger?: boolean;               // флаг, показывать ли блок триггера
  triggerEventScope?: Scope;
  triggerEventName?: string;
}

export interface EntityAbstraction {
  id: string;
  name: string;           // имя абстракции, например "Card"
  description: string;
  states: AbstractState[];
  events: AbstractEvent[];
  createdAt: number;
  updatedAt: number;
}

// Краткое представление для списка
export type AbstractionPreview = Pick<EntityAbstraction, 'id' | 'name' | 'description' | 'createdAt'>;
```


## frontend\app\features\canvas\components\analytics-sidebar.tsx

```tsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { SimNode, SimEdge, PoolSimState, TransferTreeNode } from "shared";

interface VerifyResult {
  satisfied: boolean;
  message: string;
  tool: string;
  code: string;
  counterexampleNodes?: string[];
  counterexampleEdges?: string[];
}

interface BalancingResult {
  bestParams: Record<string, number>;
  message: string;
}

interface ScenarioReport {
  reachableStates: string[];
  unreachableStates: string[];
  traps: string[];
}
import { useStore } from "@/app/store/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Activity,
  Play,
  ShieldCheck,
  AlertTriangle,
  SlidersHorizontal,
  RefreshCw,
  GitBranch,
  Layers,
  Eraser,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

function normalizeNodeType(node: { type?: string; data?: Record<string, unknown> }): string {
  const rawStruct = node.data?.struct;
  if (typeof rawStruct === "string" && rawStruct.trim()) {
    return rawStruct.toLowerCase();
  }

  const fromType = String(node.type ?? "").toLowerCase();
  return fromType.endsWith("node") ? fromType.slice(0, -4) : fromType;
}

function toSimNodes(nodes: Array<{ id: string; type?: string; data?: Record<string, unknown> }>) {
  return nodes.map((node) => ({
    id: node.id,
    type: normalizeNodeType(node),
    data: { ...(node.data ?? {}) },
  }));
}

function toSimEdges(edges: Array<{ id: string; source: string; target: string; data?: Record<string, unknown> }>) {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    data: { ...(edge.data ?? {}) },
  }));
}

// ARIMA client-side forecaster
function predictARIMA(values: number[], stepsAhead = 10): number[] {
  if (values.length < 3) {
    const last = values[values.length - 1] ?? 0;
    return Array(stepsAhead).fill(last);
  }
  const diff: number[] = [];
  for (let i = 1; i < values.length; i++) {
    diff.push(values[i] - values[i - 1]);
  }
  let num = 0;
  let den = 0;
  const meanDiff = diff.reduce((a, b) => a + b, 0) / diff.length;
  for (let i = 1; i < diff.length; i++) {
    num += (diff[i] - meanDiff) * (diff[i - 1] - meanDiff);
    den += Math.pow(diff[i - 1] - meanDiff, 2);
  }
  const phi = den === 0 ? 0.5 : num / den;
  const predDiff: number[] = [];
  let lastDiff = diff[diff.length - 1];
  for (let h = 0; h < stepsAhead; h++) {
    const nextDiff = meanDiff + phi * (lastDiff - meanDiff);
    predDiff.push(nextDiff);
    lastDiff = nextDiff;
  }
  const forecast: number[] = [];
  let lastVal = values[values.length - 1];
  for (let h = 0; h < stepsAhead; h++) {
    const nextVal = Math.max(0, lastVal + predDiff[h]);
    forecast.push(nextVal);
    lastVal = nextVal;
  }
  return forecast;
}

export const AnalyticsSidebar: React.FC = () => {
  const {
    nodes,
    edges,
    applyDeadlockHighlight,
    clearDeadlockHighlight,
    applyLouvainClustering,
    clearLouvainClustering,
    highlightVerificationPath,
    clearVerificationHighlight,
    updateNodes,
    updateNodeData,
  } = useStore();

  const [activeTab, setActiveTab] = useState("deadlocks");

  // 1. Deadlock Detection state
  const [deadlockCycles, setDeadlockCycles] = useState<string[][]>([]);
  const [hasRunDeadlocks, setHasRunDeadlocks] = useState(false);

  const handleDeadlockDetection = async () => {
    try {
      const res = await fetch("/api/simulation/deadlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges }),
      });
      const data = await res.json();
      if (res.ok) {
        setDeadlockCycles(data.cycles || []);
        applyDeadlockHighlight(data.deadlockedNodeIds || [], data.deadlockedEdgeIds || []);
        setHasRunDeadlocks(true);
      } else {
        alert("Ошибка при поиске дедлоков: " + (data.error || "Неизвестная ошибка"));
      }
    } catch (e) {
      console.error(e);
      alert("Не удалось связаться с сервером для поиска дедлоков.");
    }
  };

  const handleClearDeadlocks = () => {
    clearDeadlockHighlight();
    setDeadlockCycles([]);
    setHasRunDeadlocks(false);
  };

  const handleLouvainClustering = async () => {
    try {
      const res = await fetch("/api/simulation/clustering", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges }),
      });
      const data = await res.json();
      if (res.ok && data.clusters) {
        applyLouvainClustering(data.clusters);
      } else {
        alert("Ошибка при расчете кластеризации: " + (data.error || "Неизвестная ошибка"));
      }
    } catch (e) {
      console.error(e);
      alert("Не удалось связаться с сервером для расчета кластеризации.");
    }
  };

  // 2. Formal Verification state
  const [formula, setFormula] = useState("G(health > 0)");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);

  const runVerification = async () => {
    setVerifying(true);
    clearVerificationHighlight();
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges, formula }),
      });
      const data = await res.json();
      setVerifyResult(data);
      if (!data.satisfied && data.counterexampleNodes) {
        highlightVerificationPath(data.counterexampleNodes, data.counterexampleEdges || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setVerifying(false);
    }
  };

  const clearVerification = () => {
    clearVerificationHighlight();
    setVerifyResult(null);
  };

  // 3. Parameter Balancing state
  const [balancing, setBalancing] = useState(false);
  const [balancingResult, setBalancingResult] = useState<BalancingResult | null>(null);
  const [targetPool, setTargetPool] = useState("");
  const [targetValue, setTargetValue] = useState("50");
  const [targetStep, setTargetStep] = useState("20");

  const poolNodes = useMemo(
    () => nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool"),
    [nodes]
  );
  const optimizableEdges = useMemo(
    () => edges.filter((e) => e.data?.edgeBlock === "resource"),
    [edges]
  );

  const startParameterBalancing = async () => {
    if (!targetPool) return;
    setBalancing(true);
    try {
      const res = await fetch("/api/balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes,
          edges,
          parameters: optimizableEdges.map((e) => ({
            id: e.id,
            type: "edge",
            min: 0,
            max: 20,
          })),
          targets: [
            {
              nodeId: targetPool,
              targetValue: Number(targetValue),
              step: Number(targetStep),
              weight: 1.0,
            },
          ],
        }),
      });
      const data = await res.json();
      setBalancingResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setBalancing(false);
    }
  };

  const applyBalancingParameters = () => {
    if (!balancingResult?.bestParams) return;
    const updates = Object.entries(balancingResult.bestParams).map(([id, val]) => ({
      id,
      data: { value: val },
    }));
    // We update edge data in Zustand. (edges are updated via updateNodeData or custom action, 
    // let's update edges directly in store since node-slice also aggregates edges).
    // Let's use Zustand actions.
    const state = (useStore as unknown as { getState: () => { edges: Array<{ id: string; data?: Record<string, unknown> }>; setEdges?: (edges: Array<{ id: string; data?: Record<string, unknown> }>) => void } }).getState();
    const updatedEdges = state.edges.map((edge) => {
      const newVal = balancingResult?.bestParams?.[edge.id];
      if (newVal !== undefined) {
        return { ...edge, data: { ...edge.data, value: newVal } };
      }
      return edge;
    });
    state.setEdges?.(updatedEdges);
    alert("Параметры успешно применены к рёбрам холста!");
  };

  // 4. Scenario state
  const [scenarioDsl, setScenarioDsl] = useState(
    `state Start {\n  choice "Принять квест" -> Active;\n  choice "Уйти" -> Start;\n}\n\nstate Active {\n  choice "Выполнить цели" -> Finish;\n  choice "Провалить" -> Fail;\n}\n\nstate Finish {\n}`
  );
  const [scenarioReport, setScenarioReport] = useState<ScenarioReport | null>(null);

  const runScenarioAnalysis = async () => {
    try {
      const res = await fetch("/api/simulation/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges, scenarioScript: scenarioDsl }),
      });
      const report = await res.json();
      if (res.ok) {
        setScenarioReport(report);
      } else {
        alert("Ошибка при анализе сценария: " + (report.error || "Неизвестная ошибка"));
      }
    } catch (e) {
      console.error(e);
      alert("Не удалось связаться с сервером для анализа сценария.");
    }
  };

  // 5. ARIMA / Time Series simulation
  const [simChartData, setSimChartData] = useState<Record<string, number | string | boolean | undefined>[]>([]);
  const [forecastPool, setForecastPool] = useState("");
  const [showForecast, setShowForecast] = useState(false);

  const runChartSimulation = async () => {
    if (poolNodes.length === 0) return;
    try {
      const res = await fetch("/api/simulation/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes: toSimNodes(nodes as any),
          edges: toSimEdges(edges as any),
          steps: 30
        }),
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setSimChartData(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Auto run simulation when pool nodes change
  useEffect(() => {
    if (poolNodes.length > 0) {
      runChartSimulation();
    }
  }, [nodes, edges]);

  // Compute Forecast line using ARIMA
  const finalChartData = useMemo(() => {
    if (!showForecast || !forecastPool || simChartData.length === 0) return simChartData;
    const historicalValues = simChartData.map((d) => typeof d[forecastPool] === "number" ? (d[forecastPool] as number) : 0);
    const predicted = predictARIMA(historicalValues, 10);

    const result = [...simChartData];
    for (let h = 0; h < 10; h++) {
      const stepNum = simChartData.length + h;
      const forecastEntry: Record<string, number | string | boolean | undefined> = { step: stepNum, isForecast: true };
      forecastEntry[`${forecastPool} (Forecast)`] = predicted[h];
      result.push(forecastEntry);
    }
    return result;
  }, [simChartData, showForecast, forecastPool]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between bg-neutral-50/40">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-indigo-600" />
          <h2 className="font-semibold text-sm text-neutral-800">Аналитика Tula</h2>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLouvainClustering}
            title="Запустить кластеризацию Лувена"
            className="h-8 w-8 text-neutral-600 hover:text-indigo-600 transition-colors"
          >
            <Layers className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={clearLouvainClustering}
            title="Сбросить кластеризацию"
            className="h-8 w-8 text-neutral-400 hover:text-red-500 transition-colors"
          >
            <Eraser className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="grid grid-cols-5 p-1 bg-neutral-100/60 mx-4 mt-3 rounded-lg border">
          <TabsTrigger value="deadlocks" className="text-xs py-1.5 transition-all">Циклы</TabsTrigger>
          <TabsTrigger value="verify" className="text-xs py-1.5 transition-all">LTL</TabsTrigger>
          <TabsTrigger value="balance" className="text-xs py-1.5 transition-all">Баланс</TabsTrigger>
          <TabsTrigger value="scenario" className="text-xs py-1.5 transition-all">Сцены</TabsTrigger>
          <TabsTrigger value="forecast" className="text-xs py-1.5 transition-all">Прогноз</TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1 px-4 py-3">
          {/* TAB 1: Deadlocks */}
          <TabsContent value="deadlocks" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Поиск дедлоков (Тарьян)
                </CardTitle>
                <CardDescription className="text-xs">
                  Построение графа зависимостей и выявление жестких циклов.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="flex gap-2">
                  <Button onClick={handleDeadlockDetection} size="sm" className="flex-1">
                    Найти циклы
                  </Button>
                  <Button onClick={handleClearDeadlocks} variant="outline" size="sm">
                    Очистить
                  </Button>
                </div>

                {hasRunDeadlocks && (
                  <div className="space-y-2 pt-2">
                    <Label className="text-xs font-semibold">Результаты поиска:</Label>
                    {deadlockCycles.length === 0 ? (
                      <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded text-xs">
                        Структурных циклов/дедлоков не обнаружено.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="p-3 bg-red-50 text-red-800 border border-red-100 rounded text-xs flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                          <span>Найдено компонентов сильной связности: {deadlockCycles.length}</span>
                        </div>
                        {deadlockCycles.map((cycle, idx) => (
                          <div key={idx} className="p-2.5 bg-neutral-50 rounded border text-xs">
                            <div className="font-semibold text-neutral-700 mb-1">Компонент #{idx + 1} ({cycle.length} узлов)</div>
                            <div className="text-neutral-500 font-mono text-[10px] break-all leading-tight">
                              {cycle.map((id) => nodes.find((n) => n.id === id)?.data?.name || nodes.find((n) => n.id === id)?.data?.label || id).join(" ➔ ")}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: Verification */}
          <TabsContent value="verify" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Play className="h-4 w-4 text-indigo-600" />
                  Автоматическая верификация
                </CardTitle>
                <CardDescription className="text-xs">
                  Трансляция модели в целевые форматы (Promela, SMV, PRISM, XML-NTA) и проверка.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Формула верификации (LTL / CTL / PCTL)</Label>
                  <Input
                    value={formula}
                    onChange={(e) => setFormula(e.target.value)}
                    placeholder="e.g. G(health > 0)"
                    className="font-mono text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={runVerification} disabled={verifying} size="sm" className="flex-1">
                    {verifying ? "Проверка..." : "Запустить верификацию"}
                  </Button>
                  <Button onClick={clearVerification} variant="outline" size="sm">
                    Сбросить
                  </Button>
                </div>

                {verifyResult && (
                  <div className="space-y-3 pt-2">
                    <Label className="text-xs font-semibold">Результат:</Label>
                    <div
                      className={cn(
                        "p-3 rounded border text-xs flex gap-2 items-start",
                        verifyResult.satisfied
                          ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                          : "bg-red-50 text-red-800 border-red-100"
                      )}
                    >
                      {verifyResult.satisfied ? (
                        <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                      )}
                      <div>
                        <div className="font-semibold">{verifyResult.satisfied ? "Выполнено" : "Нарушено"}</div>
                        <div className="text-xs mt-0.5 leading-tight">{verifyResult.message}</div>
                        <div className="text-[10px] text-neutral-400 mt-1 font-mono">
                          Инструмент: {verifyResult.tool}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">Сгенерированный спецификационный код:</Label>
                      <pre className="p-3 bg-neutral-900 text-neutral-100 text-[10px] font-mono rounded overflow-x-auto max-h-40 leading-relaxed">
                        {verifyResult.code}
                      </pre>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: Balancing */}
          <TabsContent value="balance" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-amber-600" />
                  Эволюционный балансировщик (μ+λ)
                </CardTitle>
                <CardDescription className="text-xs">
                  Эволюционная стратегия для подстройки весов рёбер под целевую траекторию.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Целевой Пул</Label>
                    <select
                      value={targetPool}
                      onChange={(e) => setTargetPool(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-input bg-background"
                    >
                      <option value="">-- Выберите пул --</option>
                      {poolNodes.map((p) => {
                        const name = ((p.data as { name?: string; label?: string } | undefined)?.name || (p.data as { name?: string; label?: string } | undefined)?.label || p.id) as string;
                        return (
                          <option key={p.id} value={p.id}>
                            {name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Целевое значение</Label>
                      <Input
                        type="number"
                        value={targetValue}
                        onChange={(e) => setTargetValue(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">На ходу (Step)</Label>
                      <Input
                        type="number"
                        value={targetStep}
                        onChange={(e) => setTargetStep(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  onClick={startParameterBalancing}
                  disabled={balancing || !targetPool}
                  size="sm"
                  className="w-full mt-2"
                >
                  {balancing ? "Оптимизация..." : "Найти баланс весов"}
                </Button>

                {balancingResult && (
                  <div className="space-y-2 pt-2">
                    <Label className="text-xs font-semibold">Рекомендованные веса рёбер:</Label>
                    <div className="p-3 bg-amber-50 text-amber-900 border border-amber-100 rounded text-xs space-y-1 leading-tight">
                      <div className="font-semibold">{balancingResult.message}</div>
                      <div className="text-[10px] text-amber-700">Нажмите "Применить", чтобы записать веса на холст.</div>
                    </div>

                    <ScrollArea className="max-h-36 border rounded p-2 bg-neutral-50/50">
                      <div className="space-y-1.5">
                        {Object.entries(balancingResult?.bestParams ?? {}).map(([id, val]) => {
                          const edge = edges.find((e) => e.id === id);
                          if (!edge) return null;
                          const from = (nodes.find((n) => n.id === edge.source)?.data as { name?: string } | undefined)?.name || edge.source;
                          const to = (nodes.find((n) => n.id === edge.target)?.data as { name?: string } | undefined)?.name || edge.target;
                          return (
                            <div key={id} className="text-xs font-mono flex justify-between border-b pb-1">
                              <span className="truncate max-w-[12rem]">{from} ➔ {to}</span>
                              <span className="font-bold text-amber-700">{val}</span>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>

                    <Button onClick={applyBalancingParameters} variant="outline" size="sm" className="w-full mt-1">
                      Применить веса рёбер
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: Scenario DSL */}
          <TabsContent value="scenario" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-cyan-600" />
                  Анализ нелинейных сценариев
                </CardTitle>
                <CardDescription className="text-xs">
                  Спецификация диалогов/квестов в DSL и проверка связности.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Сценарий (DSL редактор)</Label>
                  <Textarea
                    value={scenarioDsl}
                    onChange={(e) => setScenarioDsl(e.target.value)}
                    rows={8}
                    className="font-mono text-xs leading-relaxed"
                  />
                </div>
                <Button onClick={runScenarioAnalysis} size="sm" className="w-full">
                  Анализировать связность
                </Button>

                {scenarioReport && (
                  <div className="space-y-3 pt-2 text-xs">
                    <div>
                      <span className="font-semibold text-neutral-600">Достижимые состояния ({scenarioReport.reachableStates.length}):</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {scenarioReport.reachableStates.map((s: string) => (
                          <span key={s} className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 rounded border border-emerald-100 text-[10px] font-mono">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="font-semibold text-neutral-600">Недостижимые состояния ({scenarioReport.unreachableStates.length}):</span>
                      {scenarioReport.unreachableStates.length === 0 ? (
                        <div className="text-[10px] text-neutral-400 mt-1">Нет недостижимых состояний.</div>
                      ) : (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {scenarioReport.unreachableStates.map((s: string) => (
                            <span key={s} className="px-1.5 py-0.5 bg-red-50 text-red-800 rounded border border-red-100 text-[10px] font-mono">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <span className="font-semibold text-neutral-600">Ловушки / Тупики ({scenarioReport.traps.length}):</span>
                      {scenarioReport.traps.length === 0 ? (
                        <div className="text-[10px] text-neutral-400 mt-1">Ловушек не найдено.</div>
                      ) : (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {scenarioReport.traps.map((s: string) => (
                            <span key={s} className="px-1.5 py-0.5 bg-amber-50 text-amber-800 rounded border border-amber-100 text-[10px] font-mono flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3 text-amber-600" />
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 5: ARIMA Forecast */}
          <TabsContent value="forecast" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-violet-600" />
                  Временные ряды и ARIMA
                </CardTitle>
                <CardDescription className="text-xs">
                  Динамика пулов в симуляции и прогнозирование трендов.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="h-44 w-full bg-neutral-50/50 rounded border border-neutral-100 p-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={finalChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="step" tick={{ fontSize: 9 }} />
                      <YAxis tick={{ fontSize: 9 }} />
                      <Tooltip contentStyle={{ fontSize: "10px" }} />
                      <Legend wrapperStyle={{ fontSize: "9px" }} />
                      {poolNodes.map((p, idx) => {
                        const name = ((p.data as { name?: string; label?: string } | undefined)?.name || (p.data as { name?: string; label?: string } | undefined)?.label || p.id) as string;
                        // Avoid duplicates
                        return (
                          <Line
                            key={p.id}
                            type="monotone"
                            dataKey={name}
                            stroke={["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"][idx % 5]}
                            strokeWidth={2}
                            dot={false}
                          />
                        );
                      })}
                      {showForecast && forecastPool && (
                        <Line
                          type="monotone"
                          dataKey={`${forecastPool} (Forecast)`}
                          stroke="#8b5cf6"
                          strokeDasharray="4 4"
                          strokeWidth={2.5}
                          dot={false}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2 bg-neutral-50 p-2.5 rounded border text-xs">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Прогнозировать ARIMA(1,1,0):</Label>
                    <input
                      type="checkbox"
                      checked={showForecast}
                      onChange={(e) => setShowForecast(e.target.checked)}
                    />
                  </div>

                  {showForecast && (
                    <div className="space-y-1">
                      <Label className="text-[10px]">Выберите пул для прогноза</Label>
                      <select
                        value={forecastPool}
                        onChange={(e) => setForecastPool(e.target.value)}
                        className="w-full text-xs p-1.5 rounded border border-input bg-background"
                      >
                        <option value="">-- Выберите --</option>
                        {poolNodes.map((p) => {
                          const name = ((p.data as { name?: string; label?: string } | undefined)?.name || (p.data as { name?: string; label?: string } | undefined)?.label || p.id) as string;
                          return (
                            <option key={p.id} value={name}>
                              {name}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
};
```


## frontend\app\features\canvas\components\eraser.tsx

```tsx
import { useRef, useEffect } from "react";
import { useEraser } from "../hooks/eraser/use-eraser";
import { useEraserRenderer } from "../hooks/eraser/use-eraser-renderer";

export function Eraser() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    width,
    height,
    trailPoints,
    isDrawing,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    resetTrail,
  } = useEraser();

  const trailPointsRef = useRef(trailPoints);
  const isDrawingRef = useRef(isDrawing);
  useEffect(() => {
    trailPointsRef.current = trailPoints;
    isDrawingRef.current = isDrawing;
  }, [trailPoints, isDrawing]);

  const { startAnimation } = useEraserRenderer(
    canvasRef,
    trailPointsRef,
    isDrawingRef,
    width,
    height,
  );

  useEffect(() => {
    startAnimation();
    return () => {
      resetTrail();
    };
  }, [startAnimation, resetTrail]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="nopan nodrag tool-overlay"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    />
  );
}
```


## frontend\app\features\canvas\components\node-library-panel.tsx

```tsx
import { Panel, useReactFlow, XYPosition } from "@xyflow/react";
import { useStore } from "@store/store";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { DraggableNode } from "@/app/features/nodes/components/draggable-node";
import { BadgePlus, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid/non-secure";
import { StructType } from "shared";
import { Node } from "@xyflow/react";
import { ErasableNodeData } from "@shared-types/xyflow";
import { useCallback } from "react";
import { nodeConfig } from "@shared-config/node-config";
import { isInsideFlow } from "@shared-utils/flow-position";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

type PoolNode = Node<
  { name?: string; hidden?: boolean } & ErasableNodeData,
  "poolNode"
>;

export const NodeLibraryPanel = () => {
  const nodes = useStore((state) => state.nodes);
  const { screenToFlowPosition } = useReactFlow();
  const { addNodes, getNode } = useStore();

  const pools = nodes.filter(
    (n): n is PoolNode => n.type === "poolNode" && !n.data?.hidden,
  );

  const getPoolName = (pool: PoolNode) => {
    const name = pool.data?.name;
    return typeof name === "string" && name.trim() ? name : pool.id.slice(0, 6);
  };

  const handleDropReference = useCallback(
    (targetNodeId: string, screenPosition: XYPosition) => {
      if (!isInsideFlow(screenPosition)) return;
      const targetNode = getNode(targetNodeId) as PoolNode | undefined;
      if (!targetNode) return;
      const targetNodeName = getPoolName(targetNode);
      const position = screenToFlowPosition(screenPosition);
      const newNode = {
        id: nanoid(),
        type: "referenceNode",
        position,
        data: {
          struct: StructType.Pool,
          targetNodeId,
          targetNodeName: targetNodeName + "*",
          label: targetNodeName + "*",
          name: targetNodeName + "*",
        },
      };
      addNodes(newNode);
    },
    [screenToFlowPosition, addNodes, getNode, getPoolName],
  );

  return (
    <Panel position="top-right" className="!right-4 !top-20">
      <Card className="w-64 shadow-xl">
        <CardContent className="p-0">
          <Collapsible className="p-2">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full">
                <span>Pool Library</span>
                <ChevronsUpDown />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="transition-opacity ease-in duration-700">
              <ScrollArea className="max-h-[200px] p-2">
                {pools.length === 0 ? (
                  <div className="text-center text-xs text-muted-foreground">
                    No pools available
                  </div>
                ) : (
                  pools.map((pool) => {
                    const poolName = getPoolName(pool);
                    return (
                      <DraggableNode
                        key={pool.id}
                        className={cn(
                          "mt-1 flex cursor-grab items-center gap-2 p-2 text-xs font-medium transition-all first:mt-0",
                          nodeConfig["pool"]?.style,
                        )}
                        nodeType="reference"
                        onDrop={(_, screenPos) =>
                          handleDropReference(pool.id, screenPos)
                        }
                        icon={BadgePlus}
                        tooltipLabel={`Reference to ${poolName}`}
                      >
                        <BadgePlus size={16} />
                        <span className="truncate">{poolName}</span>
                      </DraggableNode>
                    );
                  })
                )}
              </ScrollArea>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
    </Panel>
  );
};
```


## frontend\app\features\canvas\components\right-sidebar-trigger.tsx

```tsx
"use client";

import { PanelRightOpen, PanelRightClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function RightSidebarTrigger() {
  const { open, toggle } = useRightSidebar();

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            className="h-9 w-9 rounded-md hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
          >
            <div className={cn(
              "transition-transform duration-300",
              open ? "rotate-0" : "scale-110"
            )}>
              {open ? (
                <PanelRightClose className="h-4.5 w-4.5 text-neutral-600" />
              ) : (
                <PanelRightOpen className="h-4.5 w-4.5 text-neutral-600" />
              )}
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="text-xs">
          <span>{open ? "Hide right panel" : "Show right panel"}</span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
```


## frontend\app\features\canvas\components\toolbar.tsx

```tsx
import { XYPosition } from "@xyflow/react";
import { useCallback } from "react";
import { DraggableNode } from "@/app/features/nodes/components/draggable-node";

import { cn } from "@/lib/utils";
import { useStore } from "@store/store";
import { nodeConfig } from "@shared-config/node-config";
import { isInsideFlow } from "@shared-utils/flow-position";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function Toolbar() {
  const nodeCategories = {
    TULA: [
      "source",
      "pool",
      "consumer",
      "converter",
      "gate",
      "random",
      "delay",
      "trigger",
      "end",
    ],
    SPEC: ["entity", "state", "event", "rule", "operator"],
  };

  const handleNodeDrop = useCallback(
    (nodeTypeKey: string, screenPosition: XYPosition) => {
      console.log("handleNodeDrop", nodeTypeKey, screenPosition);

      const state = useStore.getState();
      const selectedTab = state.selectedTab;
      const isSimulation = selectedTab === "simulation";

      console.log("isSimulation", isSimulation);

      const screenToFlowPosition = isSimulation
        ? state.simulationScreenToFlowPosition
        : state.templateScreenToFlowPosition;
      const addNode = isSimulation ? state.simulationAddNode : state.templateAddNode;

      if (!screenToFlowPosition || !addNode) {
        console.warn(`Missing ${isSimulation ? "simulation" : "template"} functions`);
        return;
      }

      console.log("screenToFlowPosition", screenToFlowPosition);

      if (!isInsideFlow(screenPosition)) return;

      const position = screenToFlowPosition(screenPosition);
      console.log("position", position);
      const struct = nodeConfig[nodeTypeKey]?.struct;
      console.log("struct", struct);
      if (struct !== undefined && addNode) {
        console.log(`🟢 Toolbar using ${isSimulation ? 'SIMULATION' : 'TEMPLATE'} addNode`, addNode);
        addNode(struct, position);
      }
    },
    []
  );

  

  return (
    <Sidebar collapsible="icon" className="border-r border-neutral-200 bg-neutral-50/50 shadow-sm">
      <SidebarContent className="flex flex-col items-center py-4">
        {Object.entries(nodeCategories).map(([category, types]) => (
          <SidebarGroup key={category} className="w-full px-0 flex flex-col items-center">
            <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2 select-none">
              {category}
            </SidebarGroupLabel>
            <SidebarGroupContent className="w-full flex flex-col items-center">
              <SidebarMenu className="flex flex-col items-center gap-2">
                {types.map((type) => (
                  <SidebarMenuItem key={type} className="flex justify-center w-full">
                    <DraggableNode
                      key={type}
                      className={cn(
                        "flex items-center justify-center h-10 w-10 rounded-xl border transition-all duration-200 hover:scale-108 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] active:scale-95 cursor-grab",
                        nodeConfig[type].style,
                      )}
                      nodeType={type}
                      onDrop={handleNodeDrop}
                      icon={nodeConfig[type]?.icon}
                      tooltipLabel={
                        type.charAt(0).toUpperCase() + type.slice(1)
                      }
                    />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
```


## frontend\app\features\canvas\components\unified-canvas-hud.tsx

```tsx
"use client";

import { Panel } from "@xyflow/react";
import { useSimulation } from "@/lib/simulation/tree/hooks/use-simulation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Play, 
  Square, 
  SkipForward, 
  Eraser, 
  MousePointerClick 
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface UnifiedCanvasHudProps {
  isEraserActive: boolean;
  setIsEraserActive: (active: boolean) => void;
  className?: string;
}

export const UnifiedCanvasHud = ({
  isEraserActive,
  setIsEraserActive,
  className,
}: UnifiedCanvasHudProps) => {
  const { start, stop, step, isRunning, isAnimating } = useSimulation();

  return (
    <Panel position="top-left" className={cn("z-50 animate-scale-in", className)}>
      <div className="flex items-center gap-4 rounded-full border border-neutral-200/80 bg-white/75 px-4 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.06)] backdrop-blur-md transition-all duration-300 hover:bg-white/90">
        
        {/* SECTION 1: Canvas Mode Toggle */}
        <div className="flex items-center gap-2 border-r border-neutral-200/80 pr-4">
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2">
                  <Switch
                    id="hud-canvas-mode"
                    checked={isEraserActive}
                    onCheckedChange={setIsEraserActive}
                    className="data-[state=checked]:bg-red-500"
                  />
                  <Label htmlFor="hud-canvas-mode" className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-neutral-700 select-none">
                    {isEraserActive ? (
                      <>
                        <Eraser className="h-3.5 w-3.5 text-red-500 animate-pulse" />
                        <span>Eraser</span>
                      </>
                    ) : (
                      <>
                        <MousePointerClick className="h-3.5 w-3.5 text-indigo-600" />
                        <span>Select</span>
                      </>
                    )}
                  </Label>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Toggle canvas interaction mode</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* SECTION 2: Simulation Loop Controls */}
        <div className="flex items-center gap-1.5">
          {/* Status Indicator */}
          <div className="relative flex h-2 w-2 mr-1">
            {isRunning && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span className={cn(
              "relative inline-flex rounded-full h-2 w-2",
              isRunning ? "bg-emerald-500" : "bg-neutral-300"
            )}></span>
          </div>

          <TooltipProvider delayDuration={150}>
            {/* Step Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={step}
                  disabled={isRunning || isAnimating}
                  className="h-8 w-8 rounded-full hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Execute simulation step</span>
              </TooltipContent>
            </Tooltip>

            {/* Start Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => start()}
                  disabled={isRunning}
                  className={cn(
                    "h-8 w-8 rounded-full transition-all duration-300 disabled:opacity-40",
                    isRunning 
                      ? "bg-emerald-500 text-white hover:bg-emerald-600" 
                      : "hover:bg-emerald-50 hover:text-emerald-600"
                  )}
                >
                  <Play className={cn("h-4 w-4", isRunning && "fill-current")} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Start continuous simulation</span>
              </TooltipContent>
            </Tooltip>

            {/* Stop Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={stop}
                  disabled={!isRunning}
                  className="h-8 w-8 rounded-full hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <span>Stop simulation</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

      </div>
    </Panel>
  );
};
```


## frontend\app\features\canvas\hooks\eraser\use-eraser-intersections.ts

```ts
import { ErasableNode, ErasableEdge } from "@shared-types/xyflow";
import { polylineIntersectsRectangle, pathsIntersect } from "@shared-utils/utils";
import { getEdgePathElement } from "@shared-adapters/dom.adapter";

type PathPoints = ([number, number] | [number, number, number])[];

export type IntersectionData = {
  id: string;
  type?: string;
  points?: PathPoints;
  rect?: { x: number; y: number; width: number; height: number };
};

const sampleDistance = 150;

export const useEraserIntersections = (
  nodes: ErasableNode[],
  edges: ErasableEdge[],
  getInternalNode: (id: string) => { internals: { positionAbsolute: { x: number; y: number } }; measured: { width?: number; height?: number } } | undefined,
) => {
  const getAllDescendants = (nodeId: string, allNodes: ErasableNode[]): string[] => {
    const children = allNodes.filter((n) => n.parentId === nodeId).map((n) => n.id);
    const descendants = [...children];
    for (const childId of children) {
      descendants.push(...getAllDescendants(childId, allNodes));
    }
    return descendants;
  };

  const collectNodeIntersectionData = (): IntersectionData[] => {
    return nodes.map((node) => {
      const internalNode = getInternalNode(node.id);
      if (!internalNode) return { id: node.id, type: node.type };
      const { x, y } = internalNode.internals.positionAbsolute;
      const { width = 0, height = 0 } = internalNode.measured;
      return {
        id: node.id,
        type: node.type,
        rect: { x, y, width, height },
      };
    });
  };

  const collectEdgeIntersectionData = async (): Promise<IntersectionData[]> => {
    const data: IntersectionData[] = [];
    for (const edge of edges) {
      const path = getEdgePathElement(edge.id);
      if (!path) continue;
      const length = path.getTotalLength();
      const steps = length / Math.max(10, length / sampleDistance);
      const points: [number, number][] = [];
      for (let i = 0; i <= length + steps; i += steps) {
        const point = path.getPointAtLength(i);
        points.push([point.x, point.y]);
      }
      data.push({ id: edge.id, type: edge.type, points });
    }
    return data;
  };

  const findIntersectingNodes = (
    flowPoints: [number, number][],
    nodeIntersectionData: IntersectionData[],
  ): Set<string> => {
    const nodesToDelete = new Set<string>();
    for (const nodeInfo of nodeIntersectionData) {
      let intersects = false;
      if (nodeInfo.type === "freehand" && nodeInfo.points) {
        intersects = pathsIntersect(
          flowPoints,
          nodeInfo.points as [number, number][],
          5,
        );
      } else if (nodeInfo.rect) {
        intersects = polylineIntersectsRectangle(flowPoints, nodeInfo.rect);
      }
      if (intersects) {
        nodesToDelete.add(nodeInfo.id);
        const descendants = getAllDescendants(nodeInfo.id, nodes);
        for (const descId of descendants) {
          nodesToDelete.add(descId);
        }
      }
    }
    return nodesToDelete;
  };

  const findIntersectingEdges = (
    flowPoints: [number, number][],
    edgeIntersectionData: IntersectionData[],
    nodesToDeleteIds: Set<string>,
    edgesList: ErasableEdge[],
  ): Set<string> => {
    const edgesToDelete = new Set<string>();
    for (const edge of edgesList) {
      if (nodesToDeleteIds.has(edge.source) || nodesToDeleteIds.has(edge.target)) {
        edgesToDelete.add(edge.id);
      }
    }
    for (const edgeInfo of edgeIntersectionData) {
      if (edgeInfo.points) {
        const intersects = pathsIntersect(
          flowPoints,
          edgeInfo.points as [number, number][],
          5,
        );
        if (intersects) {
          edgesToDelete.add(edgeInfo.id);
        }
      }
    }
    return edgesToDelete;
  };

  return {
    collectNodeIntersectionData,
    collectEdgeIntersectionData,
    findIntersectingNodes,
    findIntersectingEdges,
  };
};
```


## frontend\app\features\canvas\hooks\eraser\use-eraser-renderer.ts

```ts
import { useEffect, useRef, MutableRefObject } from "react";
import getStroke from "perfect-freehand";

type TimestampedPoint = {
  point: [number, number];
  timestamp: number;
};

const pathOptions = {
  size: 10,
  thinning: 0.5,
  smoothing: 0.5,
  streamline: 0.5,
  easing: (t: number) => t,
  start: { taper: true },
  end: { taper: 0 },
};

export const useEraserRenderer = (
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  trailPointsRef: MutableRefObject<TimestampedPoint[]>,
  isDrawingRef: MutableRefObject<boolean>,
  width: number,
  height: number,
) => {
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const animationFrame = useRef<number>(0);

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = width;
      canvasRef.current.height = height;
      ctxRef.current = canvasRef.current.getContext("2d");
    }
  }, [width, height, canvasRef]);

  const removeOldPoints = () => {
    const now = Date.now();
    trailPointsRef.current = trailPointsRef.current.filter((tp) => tp.timestamp > now - 100);
  };

  const drawTrail = () => {
    if (!ctxRef.current || !canvasRef.current) return;
    ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    if (trailPointsRef.current.length < 2) return;
    const strokePoints: [number, number, number][] = trailPointsRef.current.map(({ point }) => [
      point[0],
      point[1],
      0.5,
    ]);
    const stroke = getStroke(strokePoints, pathOptions);
    if (stroke.length < 2) return;
    ctxRef.current.fillStyle = "#ef4444";
    ctxRef.current.globalAlpha = 0.6;
    ctxRef.current.beginPath();
    stroke.forEach(([x, y], i) => {
      if (i === 0) ctxRef.current!.moveTo(x, y);
      else ctxRef.current!.lineTo(x, y);
    });
    ctxRef.current.closePath();
    ctxRef.current.fill();
    ctxRef.current.globalAlpha = 1.0;
  };

  const animate = () => {
    removeOldPoints();
    drawTrail();
    if (isDrawingRef.current || trailPointsRef.current.length > 0) {
      animationFrame.current = requestAnimationFrame(animate);
    }
  };

  const startAnimation = () => {
    if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
    animate();
  };

  const stopAnimation = () => {
    if (animationFrame.current) {
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = 0;
    }
  };

  useEffect(() => {
    return () => stopAnimation();
  }, []);

  return { startAnimation, stopAnimation };
};
```


## frontend\app\features\canvas\hooks\eraser\use-eraser.ts

```ts
import { useRef, useCallback } from "react";
import { useReactFlow, useStore as useReactFlowStore, type ReactFlowState } from "@xyflow/react";
import { ErasableNode, ErasableEdge } from "@shared-types/xyflow";
import { useEraserIntersections, type IntersectionData } from "./use-eraser-intersections";

type TimestampedPoint = {
  point: [number, number];
  timestamp: number;
};

const storeSelector = (state: ReactFlowState) => ({
  width: state.width,
  height: state.height,
});

export const useEraser = () => {
  const { width, height } = useReactFlowStore(storeSelector);
  const { screenToFlowPosition, deleteElements, getInternalNode, setNodes, setEdges } =
    useReactFlow<ErasableNode, ErasableEdge>();
    // ✅ Read nodes/edges from the current React Flow instance, not the global store
  const nodes = useReactFlowStore((state) => state.nodes) as ErasableNode[];
  const edges = useReactFlowStore((state) => state.edges) as ErasableEdge[];

  const {
    collectNodeIntersectionData,
    collectEdgeIntersectionData,
    findIntersectingNodes,
    findIntersectingEdges,
  } = useEraserIntersections(nodes, edges, getInternalNode);

  const trailPoints = useRef<TimestampedPoint[]>([]);
  const isDrawing = useRef(false);
  const nodeIntersectionData = useRef<IntersectionData[]>([]);
  const edgeIntersectionData = useRef<IntersectionData[]>([]);

  const updateDeletedFlags = useCallback(
    (nodesToDeleteIds: Set<string>, edgesToDeleteIds: Set<string>) => {
      setNodes((prev: ErasableNode[]) =>
        prev.map((node) =>
          nodesToDeleteIds.has(node.id)
            ? { ...node, data: { ...node.data, toBeDeleted: true } }
            : node,
        ),
      );
      setEdges((prev: ErasableEdge[]) =>
        prev.map((edge) =>
          edgesToDeleteIds.has(edge.id)
            ? { ...edge, data: { ...edge.data, toBeDeleted: true } }
            : edge,
        ),
      );
    },
    [setNodes, setEdges],
  );

  const performDeletion = useCallback(() => {
    const nodesToDelete = nodes.filter((node) => node.data.toBeDeleted);
    const edgesToDelete = edges.filter((edge) => edge.data?.toBeDeleted);
    if (nodesToDelete.length || edgesToDelete.length) {
      deleteElements({ nodes: nodesToDelete, edges: edgesToDelete });
    }
  }, [nodes, edges, deleteElements]);

  const handlePointerDown = useCallback(
    async (e: React.PointerEvent<HTMLCanvasElement>) => {
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
      isDrawing.current = true;
      trailPoints.current = [{ point: [e.pageX, e.pageY], timestamp: Date.now() }];
      nodeIntersectionData.current = collectNodeIntersectionData();
      edgeIntersectionData.current = await collectEdgeIntersectionData();
    },
    [collectNodeIntersectionData, collectEdgeIntersectionData],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (e.buttons !== 1) return;
      trailPoints.current.push({ point: [e.pageX, e.pageY], timestamp: Date.now() });
      const points = trailPoints.current.map((tp) => tp.point);
      if (points.length < 2) return;

      const flowPoints = points.map(([x, y]) => {
        const flowPos = screenToFlowPosition({ x, y });
        return [flowPos.x, flowPos.y] as [number, number];
      });

      const intersectingNodes = findIntersectingNodes(flowPoints, nodeIntersectionData.current);
      const intersectingEdges = findIntersectingEdges(
        flowPoints,
        edgeIntersectionData.current,
        intersectingNodes,
        edges,
      );
      updateDeletedFlags(intersectingNodes, intersectingEdges);
    },
    [screenToFlowPosition, findIntersectingNodes, findIntersectingEdges, edges, updateDeletedFlags],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      (e.target as HTMLCanvasElement).releasePointerCapture(e.pointerId);
      performDeletion();
      trailPoints.current = [];
      isDrawing.current = false;
    },
    [performDeletion],
  );

  return {
    width,
    height,
    trailPoints: trailPoints.current,
    isDrawing: isDrawing.current,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    resetTrail: () => {
      trailPoints.current = [];
      isDrawing.current = false;
    },
  };
};
```


## frontend\app\features\canvas\flow.tsx

```tsx
"use client";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  Node,
  useReactFlow,
  ReactFlowProvider,
  XYPosition,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eraser } from "./components/eraser";
import { Toolbar } from "./components/toolbar";
import { useStore } from "@store/store";
import { edgeTypes } from "@/app/features/edges";
import { nodeTypes, useNodeDetails } from "@/app/features/nodes";

import { markerEnd } from "@/lib/utils";
import { NodeLibraryPanel } from "./components/node-library-panel";
import { nodeConfig } from "@shared-config/node-config";
import { UnifiedCanvasHud } from "./components/unified-canvas-hud";
import { RightSidebarTrigger } from "./components/right-sidebar-trigger";

import { NodeDetailsModal } from "../node-details/node-details-modal";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { RightSidebarProvider } from "@/components/ui/right-sidebar-provider";
import { StructType } from "shared";
import { ActiveCanvasProvider } from "@/lib/active-canvas-context";
import { AbstractionConcreteConfig } from "../abstractions/components/abstraction-concrete-config";
import { AbstractionLibrarySidebar } from "../abstractions/components/abstraction-library-sidebar";
import { setConcreteConfigOpen } from "@/lib/concrete-config-guard";
import { cn } from "@/lib/utils";

const defaultEdgeOptions = {
  type: "positionable-edge",
  style: { stroke: "#000", strokeWidth: 2 },
  markerEnd: { ...markerEnd },
  data: {
    type: "bezier", // default path style
    positionHandlers: [], // empty list for handlers
    toBeDeleted: false, // optional, but consistent with erasable logic
    value: 1,
  },
};

const nodeColor = (node: Node) => {
  const type = node.type?.replace(/Node$/, "").toLowerCase();
  if (type && nodeConfig[type]) {
    return nodeConfig[type].color;
  }
  return "#ff0072";
};

function Flow() {
  const {
    nodes,
    edges,
    addNode,
    onNodesChange,
    onConnect,
    onEdgesChange,
    setSimulationScreenToFlowPosition,
    setSimulationAddNode,
  } = useStore();

  const [isEraserActive, setIsEraserActive] = useState(false);

  const { screenToFlowPosition } = useReactFlow();

  // Register simulation functions on mount
  useEffect(() => {
    setSimulationScreenToFlowPosition(screenToFlowPosition);
    setSimulationAddNode(addNode);
  }, [screenToFlowPosition, addNode, setSimulationScreenToFlowPosition, setSimulationAddNode]);

  useEffect(() => {
    const renderer = document.querySelector('.react-flow__renderer');
    const canvas = renderer?.querySelector('canvas');
    console.log('Renderer:', renderer, 'Canvas:', canvas);
  }, []);

  const visibleNodes = useMemo(
    () => nodes.filter((node) => !node.data?.hidden),
    [nodes],
  );

  const activeCanvasValue = useMemo(() => ({
    screenToFlowPosition: (pos: XYPosition) => screenToFlowPosition(pos),
    addNode: (struct: StructType, position: XYPosition) => addNode(struct, position),
  }), [screenToFlowPosition, addNode]);

  const [concreteConfigNode, setConcreteConfigNode] = useState<Node | null>(null);

  const { closeDetails, openDetails } = useNodeDetails();

  // В обработчике двойного клика или открытия деталей:
  const handleNodeDoubleClick = useCallback((event: React.MouseEvent, node: Node) => {
    if (node.type === 'entityNode' && node.data?.templateId) {
      closeDetails(); 
      setConcreteConfigNode(node);
      setConcreteConfigOpen(true);
    } else {
      // стандартное открытие details panel
      openDetails(node.id, node.type?.replace(/Node$/, '') || '');
    }
  }, [openDetails]);

  const handleCloseConcreteConfig = useCallback(() => {
    setConcreteConfigNode(null);
    setConcreteConfigOpen(false);
  }, []);

  return (
    <ActiveCanvasProvider value={activeCanvasValue}>
    <SidebarProvider
      defaultOpen={true}
      style={
        {
          "--sidebar-width": "5rem",
          "--sidebar-width-mobile": "18rem",
          "--sidebar-width-icon": "0rem",
        } as React.CSSProperties
      }
    >
      <div className="flex h-screen w-full">
        <Toolbar />
        <div className="flex flex-1 min-w-0">
          <RightSidebarProvider>
            <SidebarInset className="flex-1 overflow-hidden">
              <div className="flex h-full flex-col">
                <header className="flex h-14 shrink-0 items-center justify-between border-b px-6 bg-white/70 backdrop-blur-md sticky top-0 z-40">
                  <div className="flex items-center gap-2">
                    <SidebarTrigger className="hover:bg-neutral-100 rounded-md" />
                    <div className="h-4 w-px bg-neutral-200 mx-1" />
                    <div className="font-semibold text-sm tracking-tight text-neutral-800">Tula Platform</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors duration-300",
                      isEraserActive 
                        ? "bg-red-50 text-red-700 border-red-200/60" 
                        : "bg-indigo-50 text-indigo-700 border-indigo-200/60"
                    )}>
                      {isEraserActive ? "Eraser Mode" : "Selection Mode"}
                    </div>
                    <RightSidebarTrigger />
                  </div>
                </header>
                <div className="flex-1 min-h-0">
                  <div className="relative h-[calc(100vh-3.5rem)] w-full">
                    <ReactFlow
                      nodes={visibleNodes}
                      nodeTypes={nodeTypes}
                      edges={edges}
                      edgeTypes={edgeTypes}
                      onNodesChange={onNodesChange}
                      onEdgesChange={onEdgesChange}
                      onConnect={onConnect}
                      defaultEdgeOptions={defaultEdgeOptions}
                      onNodeDoubleClick={handleNodeDoubleClick}
                      onDragOver={(event) => event.preventDefault()}
                    >
                      <Background
                        color="skyblue"
                        variant={BackgroundVariant.Dots}
                        gap={12}
                        size={2}
                      />
                      <MiniMap
                        bgColor="#d3e3fd"
                        nodeColor={nodeColor}
                        nodeStrokeWidth={3}
                        zoomable
                        pannable
                      />
                      <Controls />
                      <NodeDetailsModal />
                      {concreteConfigNode && (
                        <AbstractionConcreteConfig
                          entityNode={concreteConfigNode}
                          onClose={handleCloseConcreteConfig}
                        />
                      )}

                      <NodeLibraryPanel />

                      {isEraserActive && <Eraser />}
                      <UnifiedCanvasHud
                        isEraserActive={isEraserActive}
                        setIsEraserActive={setIsEraserActive}
                      />
                    </ReactFlow>
                  </div>
                </div>
              </div>
            </SidebarInset>
            <AbstractionLibrarySidebar />
          </RightSidebarProvider>
        </div>
      </div>
    </SidebarProvider>
    </ActiveCanvasProvider>
  );
}

// Wrap the component before exporting
export default function FlowWrapper() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}
```


## frontend\app\features\edges\components\clickable-base-edge.tsx

```tsx
import { forwardRef } from "react";
import type { BaseEdgeProps } from "@xyflow/react";

const ClickableBaseEdge = forwardRef<SVGPathElement, BaseEdgeProps>(({
  id,
  path,
  style,
  markerEnd,
  markerStart,
  interactionWidth = 20,
  onClick,
  onContextMenu,
}, ref) => {
  return (
    <>
      <path
        ref={ref}
        id={id}
        style={style}
        d={path}
        fill="none"
        className="react-flow__edge-path"
        markerEnd={markerEnd}
        markerStart={markerStart}
      />
      {interactionWidth && (
        <path
          d={path}
          fill="none"
          strokeOpacity={0}
          strokeWidth={interactionWidth}
          className="react-flow__edge-interaction"
          onClick={onClick}
          onContextMenu={onContextMenu}
        />
      )}
    </>
  );
});

ClickableBaseEdge.displayName = "BaseEdge";

export default ClickableBaseEdge;
```


## frontend\app\features\edges\components\edge-controls.tsx

```tsx
import React from 'react';
import { EdgeLabelRenderer } from '@xyflow/react';
import { PositionHandler } from '../model/edge.types';

interface EdgeControlPointProps {
  handler: PositionHandler;
  index: number;
  stroke: string;
  strokeWidth: number;
  onDragStart: (index: number) => void;
  onDragMove: (index: number, x: number, y: number) => void;
  onDragEnd: () => void;
  onDelete: (index: number) => void;
}

const EdgeControlPoint: React.FC<EdgeControlPointProps> = ({
  handler,
  index,
  stroke,
  strokeWidth,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDelete,
}) => {
  const { x, y, active } = handler;

  const handleMouseMove = (event: React.MouseEvent) => {
    if (active === -1) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    // Координаты должны передаваться извне – упростим: пусть onDragMove сам получает позицию
    // Для простоты передадим event.clientX/clientY
    onDragMove(index, event.clientX, event.clientY);
  };

  return (
    <EdgeLabelRenderer>
      <div
        className="nopan positionHandlerContainer"
        style={{
          position: 'absolute',
          transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
          pointerEvents: 'all',
        }}
      >
        <div
          className={`positionHandlerEventContainer ${active !== -1 ? 'active' : ''}`}
          onMouseMove={handleMouseMove}
          onMouseUp={onDragEnd}
        >
          <button
            className="positionHandler"
            style={{
              backgroundColor: stroke,
              width: strokeWidth + 2,
              height: strokeWidth + 2,
              border: '5px transparent',
            }}
            onMouseDown={() => onDragStart(index)}
            onContextMenu={(e) => {
              e.preventDefault();
              onDelete(index);
            }}
          />
        </div>
      </div>
    </EdgeLabelRenderer>
  );
};

interface EdgeControlsProps {
  edgeId: string;
  handlers: PositionHandler[];
  stroke: string;
  strokeWidth: number;
  onDragStart: (edgeId: string, index: number) => void;
  onDragMove: (edgeId: string, index: number, clientX: number, clientY: number) => void;
  onDragEnd: (edgeId: string) => void;
  onDeleteHandler: (edgeId: string, index: number) => void;
}

export const EdgeControls: React.FC<EdgeControlsProps> = ({
  edgeId,
  handlers,
  stroke,
  strokeWidth,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDeleteHandler,
}) => {
  return (
    <>
      {handlers.map((handler, idx) => (
        <EdgeControlPoint
          key={`${edgeId}-handler-${idx}`}
          index={idx}
          handler={handler}
          stroke={stroke}
          strokeWidth={strokeWidth}
          onDragStart={(index) => onDragStart(edgeId, index)}
          onDragMove={(index, clientX, clientY) => onDragMove(edgeId, index, clientX, clientY)}
          onDragEnd={() => onDragEnd(edgeId)}
          onDelete={(index) => onDeleteHandler(edgeId, index)}
        />
      ))}
    </>
  );
};
```


## frontend\app\features\edges\components\edge-menu.tsx

```tsx
import React from "react";
import { createPortal } from "react-dom";
import {  EdgePathType } from "../model/edge.types";
import { EdgeSubtype, EdgeBlock } from "shared";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface EdgeMenuProps {
  position: { x: number; y: number };
  menuRef: React.RefObject<HTMLDivElement | null>;
  onSelectType: (block: EdgeBlock, subtype: EdgeSubtype) => void;
  onChangePath: (type: EdgePathType) => void;
  onClose: () => void;
}

export const EdgeMenu: React.FC<EdgeMenuProps> = ({
  position,
  menuRef,
  onSelectType,
  onChangePath,
  onClose,
}) => {
  const sections = [
    { title: "Resource (сплошная)", block: EdgeBlock.Resource },
    { title: "Trigger (пунктир)", block: EdgeBlock.Trigger },
  ];

  const handleSelect = (block: EdgeBlock, subtype: EdgeSubtype) => {
    onSelectType(block, subtype);
    onClose();
  };

  return createPortal(
    <div
      ref={menuRef}
      className="nopan"
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
        backgroundColor: "white",
        border: "1px solid #ccc",
        borderRadius: "4px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
        zIndex: 10000,
      }}
    >
      {sections.map((sec) => (
        <Collapsible key={sec.block}>
          <CollapsibleTrigger>{sec.title}</CollapsibleTrigger>
          <CollapsibleContent>
            {[EdgeSubtype.Default, EdgeSubtype.Conditional, EdgeSubtype.Probabilistic, EdgeSubtype.Modifier].map((sub) => (
              <div
                key={sub}
                className="hover:bg-gray-300 px-4 py-1 cursor-pointer capitalize"
                onClick={() => handleSelect(sec.block, sub)}
              >
                {sub}
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      ))}
      <Collapsible key="path">
        <CollapsibleTrigger>Форма пути</CollapsibleTrigger>
        <CollapsibleContent>
          {(["bezier", "straight", "smoothstep"] as EdgePathType[]).map((t) => (
            <div
              key={t}
              className="hover:bg-gray-300 px-4 py-1 cursor-pointer capitalize"
              onClick={() => {
                onChangePath(t);
                onClose();
              }}
            >
              {t}
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </div>,
    document.body,
  );
};
```


## frontend\app\features\edges\components\edge-particles.tsx

```tsx
import React from 'react';
import { EdgeLabelRenderer } from '@xyflow/react';

interface EdgeParticlesProps {
  particles: Array<{ id: string; progress: number }>;
  color: string;
  getPointAtProgress: (progress: number) => { x: number; y: number };
}

export const EdgeParticles: React.FC<EdgeParticlesProps> = ({
  particles,
  color,
  getPointAtProgress,
}) => {
  return (
    <EdgeLabelRenderer>
      {particles.map((particle) => {
        const point = getPointAtProgress(particle.progress);
        return (
          <div
            key={particle.id}
            style={{
              position: 'absolute',
              left: point.x,
              top: point.y,
              width: 12,
              height: 12,
              background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${color} 70%, ${color}e0 100%)`,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              boxShadow: `0 0 8px ${color}, 0 0 16px ${color}80`,
              zIndex: 10,
              transition: 'transform 0.1s ease',
            }}
          />
        );
      })}
    </EdgeLabelRenderer>
  );
};
```


## frontend\app\features\edges\components\edge-ui.tsx

```tsx
import React from "react";
import { EdgeMenu } from "./edge-menu";
import { EdgeValueInput } from "./edge-value-input";
import { EdgeParticles } from "./edge-particles";
import { EdgeBlock, EdgeSubtype } from "shared";
import { EdgePathType } from "../model/edge.types";

interface EdgeUIProps {
  isMenuOpen: boolean;
  menuPosition: { x: number; y: number };
  menuRef: React.RefObject<HTMLDivElement | null>;
  onSelectType: (block: EdgeBlock, subtype: EdgeSubtype) => void;
  onChangePath: (type: EdgePathType) => void;
  onCloseMenu: () => void;
  center: { x: number; y: number };
  edgeSubtype: EdgeSubtype;
  edgeData: Record<string, unknown>;
  onUpdateEdgeData: (updates: Record<string, unknown>) => void;
  particles: Array<{ id: string; progress: number }>;
  edgeId: string;
  strokeColor: string;
  getPointAtProgress: (progress: number) => { x: number; y: number };
  sourceNodeId: string;
}

export const EdgeUI: React.FC<EdgeUIProps> = ({
  isMenuOpen,
  menuPosition,
  menuRef,
  onSelectType,
  onChangePath,
  onCloseMenu,
  center,
  edgeSubtype,
  edgeData,
  onUpdateEdgeData,
  particles,
  edgeId,
  strokeColor,
  getPointAtProgress,
  sourceNodeId,
}) => {
  return (
    <>
      {isMenuOpen && (
        <EdgeMenu
          position={menuPosition}
          menuRef={menuRef}
          onSelectType={onSelectType}
          onChangePath={onChangePath}
          onClose={onCloseMenu}
        />
      )}
      <EdgeValueInput
        x={center.x}
        y={center.y}
        subtype={edgeSubtype}
        data={edgeData}
        onUpdate={onUpdateEdgeData}
        sourceNodeId={sourceNodeId}
        edgeId={edgeId}
      />
      <EdgeParticles
        particles={particles}
        color={strokeColor}
        getPointAtProgress={getPointAtProgress}   // <-- передаём
      />
    </>
  );
};
```


## frontend\app\features\edges\components\edge-value-input.tsx

```tsx
import React from "react";
import { EdgeLabelRenderer } from "@xyflow/react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { EdgeSubtype, resolveEdgeValue } from "shared";
import { useStore } from "@/app/store/store";
import { StructType } from "shared";

interface EdgeValueInputProps {
  x: number;
  y: number;
  subtype: EdgeSubtype;
  data: Record<string, unknown>;
  onUpdate: (updates: Record<string, unknown>) => void;
  sourceNodeId: string;
  edgeId: string;
}

export const EdgeValueInput: React.FC<EdgeValueInputProps> = ({
  x,
  y,
  subtype,
  data,
  onUpdate,
  sourceNodeId,
  edgeId,
}) => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);

  const sourceNode = nodes.find((n) => n.id === sourceNodeId);
  const struct = (sourceNode?.data as { struct?: string })?.struct;
  const isEditable = sourceNode && (
    ["sourceNode", "poolNode", "converterNode", "stateNode", "valueNode"].includes(sourceNode.type ?? "") ||
    ["source", "pool", "converter", "state", "value"].includes(String(struct ?? "").toLowerCase())
  );

  // Не показываем значение для Modifier ребер
  if (subtype === EdgeSubtype.Modifier) return null;

  const resolvedValue = resolveEdgeValue({ id: edgeId, source: sourceNodeId, target: "", data }, edges, nodes);

  const renderValueField = () => {
    if (isEditable) {
      return (
        <Input
          type="number"
          min={1}
          value={String(data?.value ?? 1)}
          onChange={(e) => onUpdate({ value: parseFloat(e.target.value) || 1 })}
          className="h-7 w-14 text-center border-slate-200 focus:border-blue-500 rounded font-semibold text-xs focus:ring-1 focus:ring-blue-500"
          placeholder="Rate"
        />
      );
    } else {
      // Отображаем вычисленное/унаследованное значение как красивый бейдж
      return (
        <span
          title="Inherited rate"
          className="flex h-7 items-center justify-center rounded bg-slate-50 border border-slate-200 px-2 text-xs font-semibold text-slate-600 shadow-sm"
        >
          {resolvedValue}
        </span>
      );
    }
  };

  const renderSubtypeFields = () => {
    if (subtype === EdgeSubtype.Probabilistic) {
      return (
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-medium text-slate-400">p:</span>
          <Input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={String(data?.probabilityValue ?? 0.5)}
            onChange={(e) => onUpdate({ probabilityValue: parseFloat(e.target.value) || 0 })}
            className="h-7 w-14 text-center border-slate-200 rounded text-xs"
          />
        </div>
      );
    }

    if (subtype === EdgeSubtype.Conditional) {
      const isCustom = data?.conditionMode === "custom";
      return (
        <div className="flex items-center gap-1">
          {isCustom ? (
            <Input
              value={String(data?.conditionValue ?? "")}
              onChange={(e) => onUpdate({ conditionValue: e.target.value })}
              placeholder="e.g., x > 5"
              className="h-7 w-28 text-center border-slate-200 rounded text-xs"
            />
          ) : (
            <div className="flex items-center">
              <Select
                value={String(data?.conditionOperator ?? "==")}
                onValueChange={(v: string) => onUpdate({ conditionOperator: v })}
              >
                <SelectTrigger className="h-7 w-14 rounded-r-none border-slate-200 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="min-w-[4rem]">
                  {["==", "!=", ">", "<", ">=", "<="].map((op) => (
                    <SelectItem key={op} value={op} className="text-xs">
                      {op}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={String(data?.conditionValue ?? "")}
                onChange={(e) => onUpdate({ conditionValue: e.target.value })}
                className="h-7 w-16 rounded-l-none border-l-0 border-slate-200 text-center text-xs"
              />
            </div>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-1.5 text-xs text-slate-400 hover:text-slate-600"
            onClick={() => onUpdate({ conditionMode: isCustom ? "default" : "custom" })}
          >
            {isCustom ? "↺" : "✏️"}
          </Button>
        </div>
      );
    }
    return null;
  };

  return (
    <EdgeLabelRenderer>
      <div
        style={{
          position: "absolute",
          transform: `translate(-50%, -50%) translate(${x}px,${y}px)`,
          pointerEvents: "all",
          zIndex: 1001,
        }}
        className="nodrag nopan flex items-center gap-1.5 bg-white/95 backdrop-blur-sm p-1 rounded-md border border-slate-200/90 shadow-sm shadow-slate-100/50"
      >
        {renderValueField()}
        {renderSubtypeFields()}
      </div>
    </EdgeLabelRenderer>
  );
};
```


## frontend\app\features\edges\components\edge-view.tsx

```tsx
import React from 'react';
import ClickableBaseEdge from '@/app/features/edges/components/clickable-base-edge';

interface EdgeViewProps {
  segments: string[];
  edgeStyle: React.CSSProperties;
  markerEnd?: string;
  onSegmentClick: (event: React.MouseEvent, index: number) => void;
  onContextMenu: (event: React.MouseEvent) => void;
  setPathRef: (el: SVGPathElement | null, index: number) => void;
}

export const EdgeView: React.FC<EdgeViewProps> = ({
  segments,
  edgeStyle,
  markerEnd,
  onSegmentClick,
  onContextMenu,
  setPathRef,
}) => {
  return (
    <>
      {segments.map((path, i) => (
        <ClickableBaseEdge
          key={`seg-${i}`}
          path={path}
          style={edgeStyle}
          markerEnd={i === segments.length - 1 ? markerEnd : undefined}
          onClick={(e) => onSegmentClick(e, i)}
          onContextMenu={onContextMenu}
          ref={(el) => setPathRef(el, i)}
        />
      ))}
    </>
  );
};
```


## frontend\app\features\edges\hooks\use-edge-animation.ts

```ts
import { useState, useEffect, useRef, useMemo } from "react";
import { edgeAnimationBus } from "../edge-animation-bus";

interface Particle {
  id: string;
  progress: number;
  startTime: number;
  duration: number;
}

export function useEdgeAnimation(edgeId: string, duration = 1000) {
  // Храним частицы как объект (ключ = unitId), чтобы избежать потерь
  const [particleMap, setParticleMap] = useState<Record<string, Particle>>({});
  const particleMapRef = useRef<Record<string, Particle>>({});
  const rafRef = useRef<number | null>(null);

  // Подписка на шину – добавляем новую частицу
  useEffect(() => {
    return edgeAnimationBus.subscribe((e) => {
      if (e.edgeId !== edgeId) return;
      const newParticle: Particle = {
        id: e.unitId,
        progress: 0,
        startTime: performance.now(),
        duration,
      };
      particleMapRef.current = { ...particleMapRef.current, [e.unitId]: newParticle };
      setParticleMap({ ...particleMapRef.current });
    });
  }, [edgeId, duration]);

  // Непрерывный цикл обновления всех частиц
  useEffect(() => {
    const update = () => {
      const now = performance.now();
      const current = particleMapRef.current;
      const updated: Record<string, Particle> = {};

      for (const id in current) {
        const p = current[id];
        const elapsed = now - p.startTime;
        const progress = elapsed > 0 ? Math.min(elapsed / p.duration, 1) : 0;

        if (progress >= 1) {
          // Частица завершена – удаляем
          continue;
        }
        updated[id] = { ...p, progress };
      }

      // Если что-то изменилось (частицы добавились или удалились) – обновляем состояние
      if (Object.keys(updated).length !== Object.keys(current).length || 
          Object.values(updated).some((p, i) => p.progress !== Object.values(current)[i]?.progress)) {
        particleMapRef.current = updated;
        setParticleMap(updated);
      } else {
        // Даже если прогресс не изменился (редкий случай), обновляем ref, но не состояние
        particleMapRef.current = updated;
      }

      rafRef.current = requestAnimationFrame(update);
    };

    rafRef.current = requestAnimationFrame(update);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const particles = useMemo(
    () => Object.values(particleMap),
    [particleMap]
  );

  const isActive = particles.length > 0;
  return { particles, isActive };
}
```


## frontend\app\features\edges\hooks\use-edge-handlers.ts

```ts
import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { PositionHandler } from '../model/edge.types';
import { useStore } from '@store/store';

export const useEdgeHandlers = (edgeId: string) => {
  const { screenToFlowPosition } = useReactFlow();
  const { setEdges } = useStore();

  const updateEdgeData = useCallback(
    (updates: Record<string, unknown>) => {
      setEdges((edges) =>
        edges.map((e) => (e.id === edgeId ? { ...e, data: { ...e.data, ...updates } } : e))
      );
    },
    [edgeId, setEdges]
  );

  const addHandler = useCallback(
    (event: React.MouseEvent, segmentIndex: number) => {
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers.splice(segmentIndex, 0, { ...pos, active: -1 });
          return {
            ...e,
            data: { ...e.data, positionHandlers: handlers },
          };
        })
      );
    },
    [edgeId, setEdges, screenToFlowPosition]
  );

  const updateHandlerPosition = useCallback(
    (index: number, position: { x: number; y: number }) => {
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers[index] = { ...handlers[index], ...position };
          return {
            ...e,
            data: { ...e.data, positionHandlers: handlers },
          };
        })
      );
    },
    [edgeId, setEdges]
  );

  const setHandlerActive = useCallback(
    (index: number, active: number) => {
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers[index] = { ...handlers[index], active };
          return { ...e, data: { ...e.data, positionHandlers: handlers } };
        })
      );
    },
    [edgeId, setEdges]
  );

  const removeHandler = useCallback(
    (index: number) => {
      setEdges((edges) =>
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const handlers = [...((e.data?.positionHandlers as PositionHandler[]) ?? [])];
          handlers.splice(index, 1);
          return {
            ...e,
            data: { ...e.data, positionHandlers: handlers },
          };
        })
      );
    },
    [edgeId, setEdges]
  );

  const deactivateAllHandlers = useCallback(() => {
    setEdges((edges) =>
      edges.map((e) => {
        if (e.id !== edgeId) return e;
        const handlers = (e.data?.positionHandlers as PositionHandler[])?.map((h) => ({
          ...h,
          active: -1,
        }));
        return { ...e, data: { ...e.data, positionHandlers: handlers } };
      })
    );
  }, [edgeId, setEdges]);

  return {
    updateEdgeData,
    addHandler,
    updateHandlerPosition,
    setHandlerActive,
    removeHandler,
    deactivateAllHandlers,
  };
};
```


## frontend\app\features\edges\hooks\use-edge-menu.ts

```ts
import { useState, useRef, useEffect } from 'react';

export const useEdgeMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  const open = (event: React.MouseEvent) => {
    event.preventDefault();
    setPosition({ x: event.clientX, y: event.clientY });
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return { isOpen, position, menuRef, open, close };
};
```


## frontend\app\features\edges\hooks\use-edge-model.ts

```ts
import { useMemo } from 'react';
import { EdgeProps } from '@xyflow/react';
import { PositionableEdgeData } from '../model/edge.types';
import { buildEdgePoints, buildEdgeSegments, getEdgeCenter, getEdgeStyle } from '../model/edge.model';
import { EdgeBlock, EdgeSubtype } from "shared";

export const useEdgeModel = (props: EdgeProps, isActiveTransfer: boolean) => {
  const data = props.data as PositionableEdgeData | undefined;
  const type = data?.type ?? 'bezier';
  const handlers = data?.positionHandlers ?? [];
  const edgeBlock = (data?.edgeBlock ?? EdgeBlock.Resource) as EdgeBlock;
  const edgeSubtype = (data?.edgeSubtype ?? EdgeSubtype.Default) as EdgeSubtype;
  const toBeDeleted = data?.toBeDeleted ?? false;

  const points = useMemo(
    () => buildEdgePoints(props.sourceX, props.sourceY, props.targetX, props.targetY, handlers),
    [props.sourceX, props.sourceY, props.targetX, props.targetY, handlers]
  );

  const segments = useMemo(
    () => buildEdgeSegments(points, type, props.sourcePosition, props.targetPosition),
    [points, type, props.sourcePosition, props.targetPosition]
  );

  const center = useMemo(() => getEdgeCenter(points), [points]);

  const deadlocked = data?.deadlocked ?? false;
  const highlighted = data?.highlighted ?? false;

  const edgeStyle = useMemo(
    () => getEdgeStyle(edgeBlock, edgeSubtype, isActiveTransfer, toBeDeleted, props.style?.strokeWidth as number, deadlocked, highlighted),
    [edgeBlock, edgeSubtype, isActiveTransfer, toBeDeleted, props.style?.strokeWidth, deadlocked, highlighted]
  );

  return {
    id: props.id,
    source: props.source,
    target: props.target,
    handlers,
    type,
    edgeBlock,
    edgeSubtype,
    toBeDeleted,
    points,
    segments,
    center,
    edgeStyle,
    markerEnd: props.markerEnd,
    data,
  };
};
```


## frontend\app\features\edges\hooks\use-positionable-edge.ts

```ts
import { EdgeProps } from "@xyflow/react";
import { useEdgeModel } from "./use-edge-model";
import { useEdgeHandlers } from "./use-edge-handlers";
import { useEdgeMenu } from "./use-edge-menu";
import { useEdgeAnimation } from "../hooks/use-edge-animation";
import { useReactFlow } from "@xyflow/react";
import { EdgeBlock, EdgeSubtype } from "shared";
import { EdgePathType } from "../model/edge.types";

export const usePositionableEdge = (props: EdgeProps) => {
  const animation = useEdgeAnimation(
    props.id,
    1000
  );
  const model = useEdgeModel(props, animation.isActive);
  const handlers = useEdgeHandlers(props.id);
  const menu = useEdgeMenu();

  
  const { screenToFlowPosition } = useReactFlow();

  const handleDragStart = (edgeId: string, index: number) => {
    handlers.setHandlerActive(index, Number(edgeId));
  };

  const handleDragMove = (edgeId: string, index: number, clientX: number, clientY: number) => {
    const position = screenToFlowPosition({ x: clientX, y: clientY });
    handlers.updateHandlerPosition(index, position);
  };

  const handleDragEnd = () => {
    handlers.deactivateAllHandlers();
  };

  const handleDeleteHandler = (edgeId: string, index: number) => {
    handlers.removeHandler(index);
  };

  const handleSelectType = (block: EdgeBlock, subtype: EdgeSubtype) => {
    handlers.updateEdgeData({ edgeBlock: block, edgeSubtype: subtype });
  };

  const handleChangePath = (type: EdgePathType) => {
    handlers.updateEdgeData({ type });
  };

  return {
    model,
    handlers,
    menu,
    animation,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleDeleteHandler,
    handleSelectType,
    handleChangePath,
  };
};
```


## frontend\app\features\edges\model\edge.model.ts

```ts
import {
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  EdgeProps,
} from '@xyflow/react';
import { PositionHandler, EdgePathType,  } from './edge.types';
import { EdgeBlock, EdgeSubtype } from "shared";

export const buildEdgePoints = (
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  handlers: PositionHandler[]
): [number, number][] => {
  const points: [number, number][] = [[sourceX, sourceY]];
  handlers.forEach((h) => points.push([h.x, h.y]));
  points.push([targetX, targetY]);
  return points;
};

export const buildEdgeSegments = (
  points: [number, number][],
  type: EdgePathType,
  sourcePosition: EdgeProps['sourcePosition'],
  targetPosition: EdgeProps['targetPosition']
): string[] => {
  const getPath =
    type === 'straight'
      ? getStraightPath
      : type === 'smoothstep'
      ? getSmoothStepPath
      : getBezierPath;

  const segments: string[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [path] = getPath({
      sourceX: points[i][0],
      sourceY: points[i][1],
      sourcePosition,
      targetX: points[i + 1][0],
      targetY: points[i + 1][1],
      targetPosition,
    });
    segments.push(path);
  }
  return segments;
};

export const getEdgeCenter = (points: [number, number][], offset = 30): { x: number; y: number } => {
  if (points.length < 2) return { x: 0, y: 0 };

  const dists: number[] = [0];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    total += Math.hypot(dx, dy);
    dists.push(total);
  }

  const half = total / 2;
  let idx = 0;
  while (idx < dists.length - 1 && dists[idx + 1] < half) idx++;

  const t = (half - dists[idx]) / (dists[idx + 1] - dists[idx]);
  const p1 = points[idx];
  const p2 = points[idx + 1];

  const midX = p1[0] + (p2[0] - p1[0]) * t;
  const midY = p1[1] + (p2[1] - p1[1]) * t;

  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-5) return { x: p1[0], y: p1[1] - 60 };

  return {
    x: midX + (-dy / len) * offset,
    y: midY + (dx / len) * offset,
  };
};

export const getEdgeStyle = (
  edgeBlock: EdgeBlock,
  edgeSubtype: EdgeSubtype,
  isActive: boolean,
  toBeDeleted: boolean,
  baseStrokeWidth = 2,
  deadlocked = false,
  highlighted = false
): React.CSSProperties => {
  let strokeColor = '#94a3b8'; // Slate 400
  if (edgeSubtype === EdgeSubtype.Probabilistic) strokeColor = '#f43f5e'; // Rose 500
  else if (edgeSubtype === EdgeSubtype.Conditional) strokeColor = '#06b6d4'; // Cyan 500
  else if (edgeSubtype === EdgeSubtype.Modifier) strokeColor = '#f59e0b'; // Amber 500

  let finalStrokeColor = isActive ? '#3b82f6' : strokeColor;
  let finalStrokeWidth = isActive ? 4 : baseStrokeWidth;

  if (deadlocked) {
    finalStrokeColor = '#ef4444'; // Red 500
    finalStrokeWidth = 4;
  } else if (highlighted) {
    finalStrokeColor = '#3b82f6'; // Blue 500
    finalStrokeWidth = 4;
  }

  return {
    stroke: finalStrokeColor,
    strokeWidth: finalStrokeWidth,
    strokeDasharray: edgeBlock === EdgeBlock.Trigger ? '5,5' : 'none',
    opacity: toBeDeleted ? 0.3 : 1,
    transition: 'stroke 0.2s, stroke-width 0.2s',
    ...(edgeSubtype === EdgeSubtype.Modifier ? { strokeDasharray: '3,3' } : {}),
  };
};

export const getEdgeCenterFromProps = (props: EdgeProps, handlers: PositionHandler[]) => {
  const points = buildEdgePoints(
    props.sourceX,
    props.sourceY,
    props.targetX,
    props.targetY,
    handlers
  );
  return getEdgeCenter(points);
};

/**
 * Резервный вариант: возвращает точку на ломаной (points) по прогрессу (0–1)
 */
export const getPointAlongPoints = (
  progress: number,
  points: [number, number][]
): { x: number; y: number } => {
  if (!points.length) return { x: 0, y: 0 };
  if (points.length === 1 || progress <= 0) return { x: points[0][0], y: points[0][1] };
  if (progress >= 1) return { x: points[points.length - 1][0], y: points[points.length - 1][1] };

  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    total += Math.hypot(dx, dy);
    lengths.push(total);
  }
  const target = progress * total;
  let i = 0;
  while (i < lengths.length && lengths[i] < target) i++;
  if (i >= lengths.length) i = lengths.length - 1;

  const prevLen = i === 0 ? 0 : lengths[i - 1];
  const segLen = lengths[i] - prevLen;
  const t = segLen === 0 ? 0 : (target - prevLen) / segLen;

  const p1 = points[i];
  const p2 = points[i + 1] || points[i];
  return {
    x: p1[0] + (p2[0] - p1[0]) * t,
    y: p1[1] + (p2[1] - p1[1]) * t,
  };
};
```


## frontend\app\features\edges\model\edge.types.ts

```ts
import { Edge } from "@xyflow/react"
import { EdgeSubtype, EdgeBlock } from "shared";

export type EdgePathType = 'bezier' | 'straight' | 'smoothstep'

export interface PositionHandler {
  x: number
  y: number
  active: number // -1 или индекс ребра
}

export interface PositionableEdgeData {
  type?: EdgePathType;
  positionHandlers?: PositionHandler[];
  edgeBlock?: EdgeBlock;
  edgeSubtype?: EdgeSubtype;
  probabilityValue?: number;
  conditionMode?: 'default' | 'custom';
  conditionOperator?: string;
  conditionValue?: string;
  toBeDeleted?: boolean;
  deadlocked?: boolean;
  highlighted?: boolean;
  [key: string]: unknown;
}

export type PositionableEdge = Edge<PositionableEdgeData, 'positionable-edge'>;
```


## frontend\app\features\edges\edge-animation-bus.ts

```ts
type EdgeAnimationEvent = {
  edgeId: string
  unitId: string
}

type Listener = (e: EdgeAnimationEvent) => void

class EdgeAnimationBus {
  private listeners = new Set<Listener>()

  emit(e: EdgeAnimationEvent) {
    console.log('Bus emit', e);
    this.listeners.forEach(l => l(e))
  }

  subscribe(cb: Listener) {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }
}

export const edgeAnimationBus = new EdgeAnimationBus()
```


## frontend\app\features\edges\index.tsx

```tsx
import { FC, useRef, useCallback, useMemo } from "react";
import { EdgeProps } from "@xyflow/react";
import { usePositionableEdge } from "./hooks/use-positionable-edge";
import { EdgeView } from "./components/edge-view";
import { EdgeControls } from "./components/edge-controls";
import { EdgeUI } from "./components/edge-ui";
import { getPointAlongPoints } from "./model/edge.model"; // резервный вариант

export const PositionableEdge: FC<EdgeProps> = (props) => {
  const {
    model,
    handlers,
    menu,
    animation,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleDeleteHandler,
    handleSelectType,
    handleChangePath,
  } = usePositionableEdge(props);

  // ----- SVG-пути сегментов ребра -----
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);

  const setPathRef = useCallback((el: SVGPathElement | null, index: number) => {
    pathRefs.current[index] = el;
  }, []);

  // Функция получения точки по прогрессу (0..1) вдоль реального SVG-пути
  const getPointAtProgress = useCallback(
    (progress: number) => {
      const paths = pathRefs.current.filter((p): p is SVGPathElement => p !== null);
      if (paths.length > 0) {
        try {
          const lengths = paths.map((p) => p.getTotalLength());
          const totalLength = lengths.reduce((sum, l) => sum + l, 0);
          const targetLength = progress * totalLength;

          let accumulatedLength = 0;
          for (let i = 0; i < paths.length; i++) {
            const path = paths[i];
            const len = lengths[i];
            if (accumulatedLength + len >= targetLength || i === paths.length - 1) {
              const segmentProgress = len > 0 ? (targetLength - accumulatedLength) / len : 0;
              const pt = path.getPointAtLength(segmentProgress * len);
              return { x: pt.x, y: pt.y };
            }
            accumulatedLength += len;
          }
        } catch (err) {
          console.warn("Failed to get point at length on SVG path", err);
        }
      }
      // Запасной вариант – по ломаной (если путь ещё не отрендерился)
      return getPointAlongPoints(progress, model.points);
    },
    [model.points]
  );

  // Стиль с подсветкой активности
  const edgeStyle = useMemo(
    () => ({
      ...model.edgeStyle,
      stroke: animation.isActive ? "#3b82f6" : model.edgeStyle.stroke,
      strokeWidth: animation.isActive ? 4 : model.edgeStyle.strokeWidth,
    }),
    [model.edgeStyle, animation.isActive]
  );

  return (
    <>
      <EdgeView
        segments={model.segments}
        edgeStyle={edgeStyle}
        markerEnd={model.markerEnd}
        onSegmentClick={handlers.addHandler}
        onContextMenu={menu.open}
        setPathRef={setPathRef}
      />
      <EdgeControls
        edgeId={props.id}
        handlers={model.handlers}
        stroke={edgeStyle.stroke as string}
        strokeWidth={edgeStyle.strokeWidth as number}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onDeleteHandler={handleDeleteHandler}
      />
      <EdgeUI
        isMenuOpen={menu.isOpen}
        menuPosition={menu.position}
        menuRef={menu.menuRef}
        onSelectType={handleSelectType}
        onChangePath={handleChangePath}
        onCloseMenu={menu.close}
        center={model.center}
        edgeSubtype={model.edgeSubtype}
        edgeData={model.data || {}}
        onUpdateEdgeData={handlers.updateEdgeData}
        particles={animation.particles}
        edgeId={props.id}
        strokeColor={edgeStyle.stroke as string}
        getPointAtProgress={getPointAtProgress}
        sourceNodeId={props.source}
      />
    </>
  );
};

export default PositionableEdge;

export const edgeTypes = {
  "positionable-edge": PositionableEdge,
};
```


## frontend\app\features\forms\components\blocks\array-editor.tsx

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2, GripVertical } from "lucide-react";

interface ArrayEditorProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  addButtonLabel?: string;
  showDragHandle?: boolean;
}

export const ArrayEditor = ({
  label,
  items,
  onChange,
  placeholder = "",
  addButtonLabel = "Add",
  showDragHandle = false,
}: ArrayEditorProps) => {
  const addItem = () => {
    onChange([...items, ""]);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    onChange(newItems);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Label>{label}</Label>
        <Button variant="outline" size="sm" onClick={addItem}>
          <PlusCircle className="h-4 w-4 mr-2" />
          {addButtonLabel}
        </Button>
      </div>
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {showDragHandle && (
            <GripVertical className="h-4 w-4 text-gray-400 cursor-move" />
          )}
          <Input
            value={item}
            onChange={(e) => updateItem(index, e.target.value)}
            placeholder={placeholder || `Value ${index + 1}`}
            className="flex-1"
          />
          <Button variant="ghost" size="icon" onClick={() => removeItem(index)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
};
```


## frontend\app\features\forms\components\blocks\converter-prob-effects-editor.tsx

```tsx
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2 } from "lucide-react";
import { ConverterProbEffect } from "../../../../shared/types/node-details-types";

interface ConverterProbEffectsEditorProps {
  effects: ConverterProbEffect[];
  onChange: (effects: ConverterProbEffect[]) => void;
}

export const ConverterProbEffectsEditor = ({
  effects,
  onChange,
}: ConverterProbEffectsEditorProps) => {
  const addEffect = () => {
    const newEffect: ConverterProbEffect = {
      id: crypto.randomUUID(),
      conversionIn: 1,
      conversionOut: 1,
      probability: 0.5,
    };
    onChange([...effects, newEffect]);
  };

  const removeEffect = (id: string) => {
    onChange(effects.filter((eff) => eff.id !== id));
  };

  const updateEffect = (
    id: string,
    field: keyof ConverterProbEffect,
    value: string | number,
  ) => {
    onChange(
      effects.map((eff) => (eff.id === id ? { ...eff, [field]: value } : eff)),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Label>Probabilistic Conversion Effects</Label>
        <Button variant="outline" size="sm" onClick={addEffect}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Effect
        </Button>
      </div>
      {effects.map((eff, index) => (
        <Card key={eff.id} className="relative">
          <CardHeader className="p-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Effect #{index + 1}</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeEffect(eff.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-3 pt-0 space-y-2">
            <div className="space-y-1">
              <Label className="text-xs">Conversion (in:out)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={eff.conversionIn}
                  onChange={(e) =>
                    updateEffect(
                      eff.id,
                      "conversionIn",
                      parseInt(e.target.value),
                    )
                  }
                  className="w-20"
                />
                <span>:</span>
                <Input
                  type="number"
                  value={eff.conversionOut}
                  onChange={(e) =>
                    updateEffect(
                      eff.id,
                      "conversionOut",
                      parseInt(e.target.value),
                    )
                  }
                  className="w-20"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Probability (0-1)</Label>
              <Input
                type="number"
                min="0"
                max="1"
                step="0.1"
                value={eff.probability}
                onChange={(e) =>
                  updateEffect(
                    eff.id,
                    "probability",
                    parseFloat(e.target.value),
                  )
                }
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
```


## frontend\app\features\forms\components\blocks\converter-ratio-field.tsx

```tsx
// app/components/node-details/shared/converter-ratio-input.tsx
import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldRendererProps } from "../../field-render-props";

export const ConverterRatioField = ({ field, value, onChange, disabled } : FieldRendererProps) => {
  console.log("Rendering ConverterRatioField with value:", value);
  const defaultVal = (field.defaultValue as { conversionIn?: number; conversionOut?: number } | undefined) || {};
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{field.label}</Label>
      <div className="flex gap-2 items-center" aria-disabled={disabled}>
        <Input
          type="number"
          className="h-8 w-20 border rounded px-2 text-sm"
          value={defaultVal.conversionIn ?? 1}
          onChange={(e) => onChange("conversionIn", parseInt(e.target.value) || 0)}
        />
        <span>:</span>
        <Input
          type="number"
          className="h-8 w-20 border rounded px-2 text-sm"
          value={defaultVal.conversionOut ?? 1}
          onChange={(e) => onChange("conversionOut", parseInt(e.target.value) || 0)}
        />
      </div>
    </div>
  );
};
```


## frontend\app\features\forms\components\blocks\enum-editor.tsx

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2 } from "lucide-react";

interface EnumEditorProps {
  values: string[];
  onChange: (values: string[]) => void;
  label?: string;
}

export const EnumEditor = ({
  values,
  onChange,
  label = "Enum Values",
}: EnumEditorProps) => {
  const addValue = () => {
    onChange([...values, ""]);
  };

  const removeValue = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const updateValue = (index: number, value: string) => {
    const newValues = [...values];
    newValues[index] = value;
    onChange(newValues);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Label>{label}</Label>
        <Button variant="outline" size="sm" onClick={addValue}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Value
        </Button>
      </div>
      {values.map((value, index) => (
        <div key={index} className="flex items-center gap-2">
          <Input
            value={value}
            onChange={(e) => updateValue(index, e.target.value)}
            placeholder={`Value ${index + 1}`}
            className="flex-1"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeValue(index)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
};
```


## frontend\app\features\forms\components\blocks\probabilistic-effects-editor.tsx

```tsx
// app/features/forms/components/blocks/probabilistic-effects-editor.tsx
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2 } from "lucide-react";
import { EventEffectGroup } from "../fields/event-effect-group";
import { LeafField } from "@/lib/schema-form/types";

// Тип для одного вероятностного эффекта – включает поля эффекта (как в обычном событии)
export interface ProbabilisticEffect {
  id: string;
  // Поля эффекта (такие же, как в event-effect-group)
  targetStateId?: string;
  operator?: "+" | "-";
  valueMode?: "literal" | "state";
  literalValue?: number;
  valueStateScope?: "self" | "target";
  valueStateId?: string;
  // Вероятность (0-1)
  probability: number;
}

interface ProbabilisticEffectsEditorProps {
  effects: ProbabilisticEffect[];
  onChange: (effects: ProbabilisticEffect[]) => void;
  label?: string;
  disabled?: boolean;
  context?: unknown;
}

export const ProbabilisticEffectsEditor = ({
  effects,
  onChange,
  label = "Probabilistic Effects",
  disabled,
  context,
}: ProbabilisticEffectsEditorProps) => {
  const addEffect = () => {
    const newEffect: ProbabilisticEffect = {
      id: crypto.randomUUID(),
      operator: "+",
      valueMode: "literal",
      literalValue: 0,
      probability: 0.5,
    };
    onChange([...effects, newEffect]);
  };

  const removeEffect = (id: string) => {
    onChange(effects.filter((eff) => eff.id !== id));
  };

  const updateEffect = (id: string, updates: Partial<ProbabilisticEffect>) => {
    onChange(
      effects.map((eff) =>
        eff.id === id ? { ...eff, ...updates } : eff
      )
    );
  };

  // Обработчик изменений полей эффекта, который получает (key, value) от EventEffectGroup
  const handleEffectChange = (id: string) => (key: string, value: unknown) => {
    updateEffect(id, { [key]: value } as Partial<ProbabilisticEffect>);
  };

  // Фиктивное поле для передачи в EventEffectGroup (тип event-effect-group)
  const fakeField: LeafField = {
    key: "probabilistic-effect-group",
    label: "Effect",
    type: "event-effect-group",
    defaultValue: {},
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Label>{label}</Label>
        <Button
          variant="outline"
          size="sm"
          onClick={addEffect}
          disabled={disabled}
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Probabilistic Effect
        </Button>
      </div>
      {effects.map((eff, index) => (
        <Card key={eff.id} className="relative border shadow-sm">
          <CardHeader className="p-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Effect #{index + 1}</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeEffect(eff.id)}
              disabled={disabled}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-3 pt-0 space-y-4">
            {/* Блок эффекта – используем EventEffectGroup */}
            <EventEffectGroup
              field={fakeField}
              value={null}
              onChange={handleEffectChange(eff.id)}
              disabled={disabled}
              context={context}
              data={eff as unknown as Record<string, unknown>} // передаём объект эффекта как data, чтобы EventEffectGroup читал из него поля
            />
            {/* Поле вероятности */}
            <div className="space-y-1">
              <Label className="text-xs">Probability (0-1)</Label>
              <Input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={eff.probability}
                onChange={(e) =>
                  updateEffect(eff.id, {
                    probability: parseFloat(e.target.value) || 0,
                  })
                }
                disabled={disabled}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
```


## frontend\app\features\forms\components\fields\checkbox-field.tsx

```tsx
import { Label } from "@/components/ui/label";
import { FieldRendererProps } from "../../field-render-props";

export const CheckboxField = ({ field, value, onChange, disabled } : FieldRendererProps) => (
    <div className="flex items-center space-x-2">
      <input
        type="checkbox"
        checked={!!value}
        disabled={disabled}
        onChange={(e) => onChange(field.key, e.target.checked)}
      />
      <Label>{field.label}</Label>
    </div>
  )
```


## frontend\app\features\forms\components\fields\custom-field.tsx

```tsx
import { FieldRendererProps } from "../../field-render-props";

export const CustomField = ({ field, value, onChange, context } : FieldRendererProps) => {
    if (field.type !== "custom") return null;
    return <>{field.render(value, (k, v) => onChange(field.key, v), context)}</>;
};
```


## frontend\app\features\forms\components\fields\event-condition-group.tsx

```tsx
// app/features/forms/components/fields/event-condition-group.tsx
import { useCallback } from 'react';
import { FieldRendererProps } from '../../field-render-props';
import { CheckboxField } from './checkbox-field';
import { SelectField } from './select-field';
import { NumberField } from './number-field';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LeafField } from '@/lib/schema-form/types';

export const EventConditionGroup = ({ field, value, onChange, disabled, data, context }: FieldRendererProps) => {
  const eventData = data;
  const hasRequirements = eventData?.hasRequirements ?? false;

  const patch = useCallback((key: string, val: unknown) => {
    onChange(key, val);
  }, [onChange]);

  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Condition (Requirement)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <CheckboxField
          field={{ key: 'hasRequirements', label: 'Use Condition', type: 'checkbox' } as LeafField}
          value={hasRequirements}
          onChange={patch}
          disabled={disabled}
        />

        {hasRequirements && (
          <div className="grid grid-cols-2 gap-4">
            {/* SCOPE для состояния условия */}
            <SelectField
              field={{ key: 'requiresStateScope', label: 'State Scope', type: 'select', props: { placeholder: "Self / Target" } } as LeafField}
              value={eventData?.requiresStateScope ?? 'self'}
              onChange={patch}
              disabled={disabled}
              context={context}
              data={eventData}
              customOptions={[
                { value: 'self', label: 'Self Entity' },
                { value: 'target', label: 'Target Entity' },
              ]}
            />
            {/* Состояние условия – зависит от scope и targetEntityId */}
            <SelectField
              field={{ key: 'requiresStateId', label: 'Condition State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
              value={eventData?.requiresStateId ?? ''}
              onChange={patch}
              disabled={disabled || !(eventData?.targetEntityId && eventData?.requiresStateScope === 'target') && eventData?.requiresStateScope !== 'self'}
              context={context}
              data={eventData}
            />
            <SelectField
              field={{ key: 'requiresOperator', label: 'Operator', type: 'select' } as LeafField}
              value={eventData?.requiresOperator ?? '>='}
              onChange={patch}
              disabled={disabled}
              context={context}
              data={eventData}
              customOptions={[
                { value: '>', label: '>' }, { value: '<', label: '<' },
                { value: '>=', label: '>=' }, { value: '<=', label: '<=' },
                { value: '==', label: '==' }, { value: '!=', label: '!=' },
              ]}
            />
            <SelectField
              field={{ key: 'requiresValueMode', label: 'Value Source', type: 'select' } as LeafField}
              value={eventData?.requiresValueMode ?? 'literal'}
              onChange={patch}
              disabled={disabled}
              context={context}
              data={eventData}
              customOptions={[
                { value: 'literal', label: 'Standard Value' },
                { value: 'state', label: 'Entity State' },
              ]}
            />

            {eventData?.requiresValueMode === 'literal' && (
              <NumberField
                field={{ key: 'requiresLiteralValue', label: 'Value', type: 'number' } as LeafField}
                value={eventData.requiresLiteralValue ?? 0}
                onChange={patch}
                disabled={disabled}
              />
            )}

            {eventData?.requiresValueMode === 'state' && (
              <>
                <SelectField
                  field={{ key: 'requiresValueStateScope', label: 'Value State Scope', type: 'select', props: { placeholder: "Select scope" } } as LeafField}
                  value={eventData.requiresValueStateScope ?? 'self'}
                  onChange={patch}
                  disabled={disabled}
                  context={context}
                  data={eventData}
                  customOptions={[
                    { value: 'self', label: 'Self Entity' },
                    { value: 'target', label: 'Target Entity' },
                  ]}
                />
                <SelectField
                  field={{ key: 'requiresValueStateId', label: 'Value State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
                  value={eventData.requiresValueStateId ?? ''}
                  onChange={patch}
                  disabled={disabled}
                  context={context}
                  data={eventData}
                />
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
```


## frontend\app\features\forms\components\fields\event-effect-group.tsx

```tsx
// app/features/forms/components/fields/event-effect-group.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SelectField } from "./select-field";
import { LeafField } from "@/lib/schema-form/types";
import { NumberField } from "./number-field";
import { FieldRendererProps } from "../../field-render-props";

export const EventEffectGroup = ({ field, value, onChange, disabled, data, context }: FieldRendererProps) => {
  const eventData = data;
  const patch = (key: string, val: unknown) => onChange(key, val);

  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Effect</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {/* SCOPE для состояния эффекта */}
          <SelectField
            field={{ key: 'effectTargetStateScope', label: 'State Scope', type: 'select', props: { placeholder: "Self / Target" } } as LeafField}
            value={eventData?.effectTargetStateScope ?? 'self'}
            onChange={patch}
            disabled={disabled}
            context={context}
            data={eventData}
            customOptions={[
              { value: 'self', label: 'Self Entity' },
              { value: 'target', label: 'Target Entity' },
            ]}
          />
          <SelectField
            field={{ key: 'effectTargetStateId', label: 'Affected State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
            value={eventData?.effectTargetStateId ?? ''}
            onChange={patch}
            disabled={disabled || !(eventData?.targetEntityId && eventData?.effectTargetStateScope === 'target') && eventData?.effectTargetStateScope !== 'self'}
            context={context}
            data={eventData}
          />
          <SelectField
            field={{ key: 'effectOperator', label: 'Operator', type: 'select' } as LeafField}
            value={eventData?.effectOperator ?? '+'}
            onChange={patch}
            disabled={disabled}
            context={context}
            data={eventData}
            customOptions={[
              { value: '+', label: '+' },
              { value: '-', label: '-' },
            ]}
          />
          <SelectField
            field={{ key: 'effectValueMode', label: 'Value Source', type: 'select' } as LeafField}
            value={eventData?.effectValueMode ?? 'literal'}
            onChange={patch}
            disabled={disabled}
            context={context}
            data={eventData}
            customOptions={[
              { value: 'literal', label: 'Standard Value' },
              { value: 'state', label: 'Entity State' },
            ]}
          />
          {eventData?.effectValueMode === 'literal' && (
            <NumberField
              field={{ key: 'effectLiteralValue', label: 'Value', type: 'number' } as LeafField}
              value={eventData?.effectLiteralValue ?? 0}
              onChange={patch}
              disabled={disabled}
            />
          )}
          {eventData?.effectValueMode === 'state' && (
            <>
              <SelectField
                field={{ key: 'effectValueStateScope', label: 'Value State Scope', type: 'select', props: { placeholder: "Select scope" } } as LeafField}
                value={eventData.effectValueStateScope ?? 'self'}
                onChange={patch}
                disabled={disabled}
                context={context}
                data={eventData}
                customOptions={[
                  { value: 'self', label: 'Self Entity' },
                  { value: 'target', label: 'Target Entity' },
                ]}
              />
              <SelectField
                field={{ key: 'effectValueStateId', label: 'Value State', type: 'select', props: { placeholder: "Select state" } } as LeafField}
                value={eventData.effectValueStateId ?? ''}
                onChange={patch}
                disabled={disabled}
                context={context}
                data={eventData}
              />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
```


## frontend\app\features\forms\components\fields\generate-event-graph-field.tsx

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { useStore } from "@store/store";
import { FieldRendererProps } from "../../field-render-props";
import { Operator, Scope, ValueMode } from "shared";

export const GenerateEventGraphField = ({ data, context }: FieldRendererProps) => {
  const addEventSubgraph = useStore((state) => state.addEventSubgraph);
  const nodeId = (context as { nodeId?: string } | undefined)?.nodeId;

  console.log("GenerateEventGraphField data", data);

  const handleClick = () => {
    if (!addEventSubgraph || !nodeId) {
      console.warn("addEventSubgraph or nodeId missing");
      return;
    }

    // data – это текущий объект события (переданный из DynamicForm)
    addEventSubgraph(
      {
        eventName: (data?.name as string) || "",
        operator: (data?.effectOperator === "+" ? Operator.Plus : Operator.Minus),
        targetEntityId: data?.targetEntityId as string | null,
        targetStateId: data?.effectTargetStateId as string | null,
        stateScope: (data?.effectTargetStateScope as Scope) || Scope.Self,
        valueMode: (data?.effectValueMode as ValueMode) || ValueMode.Literal,
        literalValue: data?.effectLiteralValue as number | undefined,
        valueStateScope: data?.effectValueStateScope as Scope | undefined,
        valueStateId: data?.effectValueStateId as string | null,
      },
      nodeId,
      { x: 0, y: 0 }
    );
  };

  return (
    <Button onClick={handleClick} variant="default" size="sm" className="w-full">
      Generate Event Graph
    </Button>
  );
};
```


## frontend\app\features\forms\components\fields\number-field.tsx

```tsx
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FieldRendererProps } from "../../field-render-props";

export const NumberField = ({ field, value, onChange, disabled } : FieldRendererProps) => {
  return (
    <div className="space-y-2">
      <Label>{field.label}</Label>
      <Input
        type="number"
        value={(value as string | number | undefined) ?? 0}
        disabled={disabled}
        min={field.type === "number" ? field.props?.min : undefined}
        max={field.type === "number" ? field.props?.max : undefined}
        step={field.type === "number" ? field.props?.step : undefined}
        onChange={(e) => onChange(field.key, parseFloat(e.target.value) || 0)}
      />
    </div>
  );
};
```


## frontend\app\features\forms\components\fields\select-field.tsx

```tsx
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FieldRendererProps } from "../../field-render-props";
import { useSelectFieldOptions } from "../../hooks/use-select-field-options";
import { SelectField as SchemaSelectField } from "@/lib/schema-form/types";

export const SelectField = ({
  field,
  value,
  onChange,
  disabled,
  context,
  data,
  customOptions,
}: FieldRendererProps & { customOptions?: { value: string; label: string }[] }) => {
  const { options } = useSelectFieldOptions(field, data ?? {}, context as Parameters<typeof useSelectFieldOptions>[2]);
  const finalOptions = customOptions ?? options;
  const selectField = field as SchemaSelectField;

  return (
    <div className="space-y-2">
      <Label>{field.label}</Label>
      <Select
        value={field.key === "targetEntityId" ? ((value as string) || "__self__") : ((value as string) ?? "")}
        onValueChange={(v) => onChange(field.key, v)}
        disabled={disabled}
      >
        <SelectTrigger className="w-full px-1 py-1">
          <SelectValue placeholder={selectField.props?.placeholder} />
        </SelectTrigger>
        <SelectContent position="item-aligned" align="start" className="w-[var(--radix-select-trigger-width)]">
          {finalOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
```


## frontend\app\features\forms\components\fields\text-field.tsx

```tsx
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FieldRendererProps } from "../../field-render-props";

export const TextField = ({
  field,
  value,
  onChange,
  disabled,
}: FieldRendererProps) => {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {field.label}
      </Label>

      <Input
        value={(value as string | number | undefined) ?? ""}
        disabled={disabled}
        onChange={(e) => onChange(field.key, e.target.value)}
        className="h-10 rounded-lg border-gray-200 focus-visible:ring-2"
      />
    </div>
  );
};
```


## frontend\app\features\forms\components\fields\textarea-field.tsx

```tsx
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldRendererProps } from "../../field-render-props";

export const TextareaField = ({
  field,
  value,
  onChange,
  disabled,
}: FieldRendererProps) => {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {field.label}
      </Label>

      <Textarea
        value={(value as string | undefined) ?? ""}
        disabled={disabled}
        rows={5}
        className="min-h-[120px] resize-y rounded-xl"
        onChange={(e) => onChange(field.key, e.target.value)}
      />
    </div>
  );
};
```


## frontend\app\features\forms\components\renderers\array-sub-form-renderer.tsx

```tsx
import { ArraySubFormSchema, LeafField } from "@schema/types";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { DynamicForm } from "../../dynamic-form";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const ArraySubFormRenderer: React.FC<{
  field: ArraySubFormSchema;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}> = ({ field, data, onChange, context }) => {
  const items = (data[field.key] as Record<string, unknown>[]) || [];


  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation(); // предотвращаем всплытие к триггеру
    const newItem: Record<string, unknown> = { id: crypto.randomUUID() };
    (field.itemSchema.fields as LeafField[]).forEach((f) => {
      if ("defaultValue" in f && f.defaultValue !== undefined) {
        newItem[f.key] = f.defaultValue;
      }
    });
    field.onAdd?.(newItem, context);
    onChange(field.key, [...items, newItem]);
  };

  const handleRemove = (index: number) => {
    const removed = items[index];
    field.onRemove?.(removed, index, context);
    onChange(
      field.key,
      items.filter((_, i) => i !== index),
    );

    // Удаляем id удалённой панели из openItems
    if (removed.id && openItems.includes(removed.id as string)) {
      setOpenItems(prev => prev.filter(id => id !== (removed.id as string)));
    }
  };

  const handleItemChange = (index: number) => (subKey: string, value: unknown) => {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, [subKey]: value } : item,
    );
    onChange(field.key, newItems);
  };

  const [openItems, setOpenItems] = useState<string[]>([]);
  const [openGlobal, setOpenGlobal] = useState<string | undefined>(field.label);
  const [open, setOpen] = useState<boolean>(true);

  return (
    <section className="space-y-4">
      {/* HEADER */}
      <Accordion
        type="single"
        collapsible
        className="space-y-3"
          value={openGlobal}
  onValueChange={setOpenGlobal}
      >
        <AccordionItem
          key={field.label}
          value={field.label}
          className="overflow-hidden rounded-2xl border bg-card shadow-sm"
        >
          <AccordionTrigger className="px-5 py-4 hover:no-underline">
            <div className="w-full flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-semibold">{field.label}</Label>

                <p className="text-xs text-muted-foreground">
                  {items.length} configured item
                  {items.length !== 1 ? "s" : ""}
                </p>
              </div>
              <span
                className={cn(
                  "mr-2 p-1 px-2 gap-2 rounded-lg border flex items-center shadow-2xl",
                  "bg-primary text-primary-foreground hover:bg-primary/80",
                )}
                onClick={handleAdd}
              >
                <Plus className="h-4 w-4" />
                {field.addLabel || "Add"}
              </span>
            </div>
          </AccordionTrigger>

          <AccordionContent className="border-t bg-muted/20 px-5 py-5">
            <ScrollArea
              className="h-[28rem]"
            >
              {/* EMPTY STATE */}
              {items.length === 0 && (
                <Card className="h-[28rem] items-center w-full border-dashed bg-muted/30">
                  <CardContent className="flex flex-col items-center justify-center flex-1 text-center">
                    <Sparkles className="mb-3 h-8 w-8 text-muted-foreground" />
                    <div className="space-y-1">
                      <p className="font-medium">No items yet</p>
                      <p className="text-sm text-muted-foreground">
                        Add your first item to configure behavior.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* ITEMS */}
              <Accordion
                type="multiple"
                className="space-y-3"
                value={openItems}
                onValueChange={setOpenItems}
              >
                {items.map((item, idx) => {
                  const title = field.itemLabel?.(item) || `Item ${idx + 1}`;

                  return (
                    <AccordionItem
                      key={item.id as string}
                      value={item.id as string}
                      className="overflow-hidden rounded-2xl border bg-card shadow-sm"
                    >
                      <AccordionTrigger className="px-5 py-4 hover:no-underline">
                        <div className="flex w-full items-center justify-between pr-4">
                          <div className="space-y-1 text-left">
                            <div className="font-medium">{title}</div>

                            <div className="text-xs text-muted-foreground">
                              Configure logic and runtime behavior
                            </div>
                          </div>
                          <span
                            className={cn(
                              "mr-2 p-1 gap-2 rounded-lg border flex items-center shadow-2xl",
                              "bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
                              "gap-2 text-red-500 hover:bg-red-50 hover:text-red-600",
                            )}
                            onClick={() => handleRemove(idx)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </span>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="border-t bg-muted/20 px-5 py-5">
                        <ScrollArea
                          className="h-[27rem]"
                        >
                          <DynamicForm
                            schema={{
                              fields: field.itemSchema.fields,
                            }}
                            data={item}
                            onChange={handleItemChange(idx)}
                            context={context}
                          />
                        </ScrollArea>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </ScrollArea>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
};
```


## frontend\app\features\forms\components\renderers\tabs-field-renderer.tsx

```tsx
import { TabsFieldSchema } from "@schema/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DynamicForm } from "../../dynamic-form";

export const TabsFieldRenderer: React.FC<{
  field: TabsFieldSchema;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}> = ({ field, data, onChange, context }) => (
    <Tabs
      defaultValue={field.tabs[0].value}
      className="w-full space-y-5"
    >
      <div className="sticky top-0 z-20 bg-background/95 pb-2 backdrop-blur">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-2 rounded-xl bg-muted p-1">
          {field.tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-lg px-4 py-2"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {field.tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className="mt-0"
        >
          <DynamicForm
            schema={{
              fields: tab.fields,
            }}
            data={data}
            onChange={onChange}
            context={context}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
```


## frontend\app\features\forms\components\form-section.tsx

```tsx
import React from "react";
import { cn } from "@/lib/utils";

interface FormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  children,
  className,
}) => {
  return (
    <section
      className={cn(
        "rounded-xl border bg-white/80 backdrop-blur-sm shadow-sm",
        "p-5 space-y-4",
        className,
      )}
    >
      {(title || description) && (
        <div className="space-y-1 border-b pb-3">
          {title && (
            <h3 className="text-sm font-semibold tracking-tight text-gray-900">
              {title}
            </h3>
          )}

          {description && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}

      {children}
    </section>
  );
};
```


## frontend\app\features\forms\hooks\use-entity-field-options.ts

```ts
import { useMemo } from "react";

type Option = { value: string; label: string };

interface NodeLike {
  id: string;
  type?: string;
  data?: {
    name?: string;
    states?: Array<{ id: string; name?: string; [key: string]: unknown }>;
    [key: string]: unknown;
  };
}

function getEntityName(node: NodeLike | null | undefined): string {
  const name = node?.data?.name;
  return typeof name === "string" && name.trim() ? name : node?.id ?? "Entity";
}

function getStateName(state: { id: string; name?: string; [key: string]: unknown } | null | undefined): string {
  const name = state?.name;
  return typeof name === "string" && name.trim() ? name : state?.id ?? "State";
}

function getEntityStates(entityNode: NodeLike | null | undefined, prefix: string): Option[] {
  const states = entityNode?.data?.states || [];
  return states.map((state) => ({
    value: state.id,
    label: `[${prefix}] ${getStateName(state)}`,
  }));
}

export function useEntityFieldOptions(
  fieldKey: string,
  data: Record<string, unknown>,
  context: {
    getNodes?: () => NodeLike[];
    nodeId?: string;
  } | undefined,
): Option[] {
  const nodes = typeof context?.getNodes === "function" ? context.getNodes() : [];
  const currentEntityId = context?.nodeId;

  return useMemo(() => {
    // TARGET ENTITY SELECT
    if (fieldKey === "targetEntityId") {
      const entityOptions = nodes
        .filter((n) => n.type === "entityNode")
        .map((n) => ({ value: n.id, label: getEntityName(n) }));
      return [
        { value: "__self__", label: "Self" },
        ...entityOptions,
      ];
    }

    // TARGET STATE SELECT
    if (fieldKey === "effectTargetStateId") {
      const selectedTargetEntityId = (data?.targetEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedTargetEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedTargetEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      return targetEntity
        ? getEntityStates(targetEntity, selectedTargetEntityId === "__self__" ? "SELF" : "TARGET")
        : [];
    }

    // VALUE STATE SELECT (для эффектов)
    if (fieldKey === "effectValueStateId") {
      const scope = (data?.effectValueStateScope as string) ?? "self";
      const selectedTargetEntityId = (data?.targetEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedTargetEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedTargetEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      const entity = scope === "self" ? sourceEntity : targetEntity;
      return entity ? getEntityStates(entity, scope === "self" ? "SELF" : "TARGET") : [];
    }

    // CONDITION ENTITY SELECT
    if (fieldKey === "requiresEntityId") {
      const entityOptions = nodes
        .filter((n) => n.type === "entityNode")
        .map((n) => ({ value: n.id, label: getEntityName(n) }));
      return [
        { value: "__self__", label: "Self" },
        ...entityOptions,
      ];
    }

    // CONDITION STATE SELECT
    if (fieldKey === "requiresStateId") {
      const selectedEntityId = (data?.requiresEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      return targetEntity
        ? getEntityStates(targetEntity, selectedEntityId === "__self__" ? "SELF" : "TARGET")
        : [];
    }

    // CONDITION VALUE STATE SELECT
    if (fieldKey === "requiresValueStateId") {
      const scope = (data?.requiresValueStateScope as string) ?? "self";
      const selectedEntityId = (data?.requiresEntityId as string) ?? "__self__";
      const sourceEntity = nodes.find((n) => n.id === currentEntityId && n.type === "entityNode") ?? null;
      const targetEntity =
        selectedEntityId !== "__self__"
          ? nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null
          : sourceEntity;
      const entity = scope === "self" ? sourceEntity : targetEntity;
      return entity ? getEntityStates(entity, scope === "self" ? "SELF" : "TARGET") : [];
    }

    // По умолчанию – возвращаем статические опции из props (если есть)
    return [];
  }, [fieldKey, data, nodes, currentEntityId]);
}
```


## frontend\app\features\forms\hooks\use-entity-options.ts

```ts
// app/features/forms/hooks/use-entity-options.ts
import { useMemo } from 'react';
import { useStore } from '@store/store';

interface NodeWithStates {
  id: string;
  type?: string;
  data?: {
    name?: string;
    states?: Array<{ id: string; name?: string }>;
  };
}

export function useEntityOptions(currentEntityId?: string | null) {
  const nodes = useStore((state) => state.nodes);
  
  const entityOptions = useMemo(() => {
    const entities = nodes
      .filter((n) => n.type === 'entityNode')
      .map((n) => ({ value: n.id, label: n.data?.name || n.id }));
    
    return [
      { value: '__self__', label: 'Self' },
      ...entities.filter((e) => e.value !== currentEntityId),
    ];
  }, [nodes, currentEntityId]);
  
  return entityOptions;
}

export function useStateOptions(entityId: string | null | undefined, nodes: NodeWithStates[]) {
  return useMemo(() => {
    if (!entityId || entityId === '__self__') {
      // Для Self нужно получить текущую entity из контекста
      return [];
    }
    const entity = nodes.find((n) => n.id === entityId && n.type === 'entityNode');
    const states = entity?.data?.states ?? [];
    return states.map((s) => ({ value: s.id, label: s.name || s.id }));
  }, [entityId, nodes]);
}
```


## frontend\app\features\forms\hooks\use-form-field.ts

```ts
// features/forms/hooks/useFormField.ts
import { useMemo } from "react";
import { AnyField, LeafField } from "@schema/types";
import { getFieldValue, isFieldVisible, isFieldDisabled } from "../model/form.model";

export function useFormField(
  field: AnyField,
  data: Record<string, unknown>,
  onChange: (key: string, value: unknown) => void,
  context?: unknown
) {
  const visible = useMemo(() => isFieldVisible(field, data), [field, data]);
  
  // Для LeafField дополнительно вычисляем значение и disabled
  const leafProps = useMemo(() => {
    if (!("key" in field)) return null; // tabs или array-subform не имеют key
    const leaf = field as LeafField;
    return {
      value: getFieldValue(data, leaf.key),
      disabled: isFieldDisabled(leaf, data),
    };
  }, [field, data]);

  const handleChange = useMemo(() => {
    if (!("key" in field)) return undefined;
    return (subKey: string, value: unknown) => {
      onChange(subKey ?? (field as LeafField).key, value);
    };
  }, [field, onChange]);

  return {
    visible,
    leafProps,
    onChange: handleChange,
  };
}
```


## frontend\app\features\forms\hooks\use-select-field-options.ts

```ts
import { useMemo } from "react";
import { LeafField } from "@schema/types";

type Option = { value: string; label: string };

interface NodeLike {
  id: string;
  type?: string;
  parentId?: string;
  data?: {
    name?: string;
    label?: string;
    states?: Array<{ id: string; name?: string; [key: string]: unknown }>;
    distributionType?: string;
    [key: string]: unknown;
  };
}

function getEntityName(node: NodeLike | null | undefined): string {
  const name = node?.data?.name;

  if (typeof name === "string" && name.trim().length > 0) {
    return name;
  }

  return node?.id ?? "Entity";
}

function getStateName(state: { id: string; name?: string; [key: string]: unknown } | null | undefined): string {
  const name = state?.name;

  if (typeof name === "string" && name.trim().length > 0) {
    return name;
  }

  return state?.id ?? "State";
}

function getEntityStates(entityNode: NodeLike | null | undefined, prefix: string): Option[] {
  const states = entityNode?.data?.states || [];

  return states.map((state) => ({
    value: state.id,
    label: `[${prefix}] ${getStateName(state)}`,
  }));
}

export function useSelectFieldOptions(
  field: LeafField,
  data: Record<string, unknown>,
  context: {
    getNodes?: () => NodeLike[];
    nodeId?: string;
  } | undefined,
) {
  const nodes = typeof context?.getNodes === "function" ? context.getNodes() : [];

  const options = useMemo(() => {
    let opt = (field.type === "select" && Array.isArray(field.props?.options))
      ? (field.props.options as Option[])
      : [];
    /**
   * TARGET ENTITY SELECT
   */
  if (field.key === "targetEntityId") {
    const entityOptions = nodes
      .filter((n) => n.type === "entityNode")
      .map((n) => ({
        value: n.id,
        label: getEntityName(n),
      }));

    opt = [
      {
        value: "__self__",
        label: "Self",
      },

      ...entityOptions,
    ];
  }

  /**
   * TARGET STATE SELECT
   */
  if (field.key === "effectTargetStateId") {
  const scope = data?.effectTargetStateScope ?? "self";
  const selectedEntityId =
    scope === "target"
      ? (data?.targetEntityId as string) ?? "__self__"
      : context?.nodeId;

  const sourceEntity = nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null;
  opt = sourceEntity
    ? getEntityStates(sourceEntity, scope === "self" ? "SELF" : "TARGET")
    : [];
}

  /**
   * VALUE STATE SELECT
   */
  if (field.key === "effectValueStateId") {
    const scope =
      typeof data?.effectValueStateScope === "string"
        ? data.effectValueStateScope
        : "self";

    const selectedTargetEntityId =
      typeof data?.targetEntityId === "string"
        ? data.targetEntityId
        : "__self__";

    const sourceEntity =
      nodes.find((n) => n.id === context?.nodeId && n.type === "entityNode") ??
      null;

    const targetEntity =
      selectedTargetEntityId !== "__self__"
        ? (nodes.find(
            (n) => n.id === selectedTargetEntityId && n.type === "entityNode",
          ) ?? null)
        : sourceEntity;

    if (scope === "self") {
      opt = sourceEntity ? getEntityStates(sourceEntity, "SELF") : [];
    } else {
      opt = targetEntity ? getEntityStates(targetEntity, "TARGET") : [];
    }
  }

  /**
   * CONDITION ENTITY SELECT
   */
  if (field.key === "requiresEntityId") {
    const entityOptions = nodes
      .filter((n) => n.type === "entityNode")
      .map((n) => ({
        value: n.id,
        label: getEntityName(n),
      }));

    opt = [
      {
        value: "__self__",
        label: "Self",
      },

      ...entityOptions,
    ];
  }

  /**
   * CONDITION STATE SELECT
   */
  if (field.key === "requiresStateId") {
  const scope = data?.requiresStateScope ?? "self";
  const selectedEntityId =
    scope === "target"
      ? (data?.targetEntityId as string) ?? "__self__"
      : context?.nodeId; // текущая сущность для self

  const sourceEntity = nodes.find((n) => n.id === selectedEntityId && n.type === "entityNode") ?? null;
  opt = sourceEntity
    ? getEntityStates(sourceEntity, scope === "self" ? "SELF" : "TARGET")
    : [];
}

  /**
   * CONDITION VALUE STATE SELECT
   */
  if (field.key === "requiresValueStateId") {
    const scope =
      typeof data?.requiresValueStateScope === "string"
        ? data.requiresValueStateScope
        : "self";

    const selectedTargetEntityId =
      typeof data?.requiresEntityId === "string"
        ? data.requiresEntityId
        : "__self__";

    const sourceEntity =
      nodes.find((n) => n.id === context?.nodeId && n.type === "entityNode") ??
      null;

    const targetEntity =
      selectedTargetEntityId !== "__self__"
        ? (nodes.find(
            (n) => n.id === selectedTargetEntityId && n.type === "entityNode",
          ) ?? null)
        : sourceEntity;

    if (scope === "self") {
      opt = sourceEntity ? getEntityStates(sourceEntity, "SELF") : [];
    } else {
      opt = targetEntity ? getEntityStates(targetEntity, "TARGET") : [];
    }
  }

  /**
 * TRIGGER EVENT SELECT
 */
if (field.key === "triggerEvent") {
  const sources = nodes.filter(
    (n) => n.type === "sourceNode" && n.data?.distributionType === "deterministic"
  );

  opt = sources.map((source) => {
    // Определяем родительскую сущность, если есть
    let label = source.data?.name ?? source.id;
    if (source.parentId) {
      const parentNode = nodes.find((n) => n.id === source.parentId && n.type === "entityNode");
      const parentName = parentNode?.data?.name ?? "?";
      label = `${parentName === "?" ? "" : `${parentName}.`}${label}`;
    }
    return {
      value: source.id,   // сохраняем имя события
      label,
    };
  });
}
    return opt
}, [context?.nodeId, data.effectValueStateScope, data.requiresEntityId, data.requiresValueStateScope, data.targetEntityId, field, nodes]);

  
  return {options};
}
```


## frontend\app\features\forms\model\form.model.ts

```ts
// features/forms/model/form.model.ts
import { AnyField, LeafField } from "@schema/types";

/**
 * Проверяет, должно ли поле отображаться при текущих data.
 */
export function isFieldVisible(field: AnyField, data: Record<string, unknown>): boolean {
  if ("conditional" in field && field.conditional) {
    return field.conditional(data);
  }
  return true;
}

/**
 * Вычисляет, заблокировано ли поле (disabled).
 */
export function isFieldDisabled(field: LeafField, data: Record<string, unknown>): boolean {
  if (!("disabled" in field)) return false;
  if (typeof field.disabled === "function") {
    return field.disabled(data);
  }
  return field.disabled ?? false;
}

/**
 * Безопасно извлекает значение по вложенному ключу (например "range.0").
 */
export function getFieldValue(data: Record<string, unknown>, key: string): unknown {
  if (!key.includes(".")) return data[key];
  return key.split(".").reduce((obj: unknown, part) => {
    if (obj === undefined || obj === null) return undefined;
    const index = Number(part);
    if (Array.isArray(obj)) {
      return isNaN(index) ? undefined : obj[index];
    }
    if (typeof obj === "object") {
      return (obj as Record<string, unknown>)[part];
    }
    return undefined;
  }, data);
}

/**
 * Создаёт объект для обновления вложенного поля.
 */
export function createFieldUpdate(key: string, value: unknown): Record<string, unknown> {
  if (!key.includes(".")) return { [key]: value };
  const parts = key.split(".");
  const result: Record<string, unknown> = {};
  let current = result;
  parts.forEach((part, index) => {
    const isLast = index === parts.length - 1;
    if (isLast) {
      current[part] = value;
    } else {
      current[part] = {};
      current = current[part] as Record<string, unknown>;
    }
  });
  return result;
}
```


## frontend\app\features\forms\registry\field-registry.tsx

```tsx
import { TextField } from "../components/fields/text-field";
import { NumberField } from "../components/fields/number-field";
import { SelectField } from "../components/fields/select-field";
import { TextareaField } from "../components/fields/textarea-field";
import { CustomField } from "../components/fields/custom-field";
import { ArrayEditor } from "../components/blocks/array-editor";
import { ConverterProbEffectsEditor } from "../components/blocks/converter-prob-effects-editor";
import { ConverterRatioField } from "../components/blocks/converter-ratio-field";
import { EnumEditor } from "../components/blocks/enum-editor";
import { ProbabilisticEffectsEditor } from "../components/blocks/probabilistic-effects-editor";
import { FieldRendererProps } from "../field-render-props";
import { CheckboxField } from "../components/fields/checkbox-field";
import { EventConditionGroup } from "../components/fields/event-condition-group";
import { EventEffectGroup } from "../components/fields/event-effect-group";
import { GenerateEventGraphField } from "../components/fields/generate-event-graph-field";


export const fieldRenderers: Record<string, React.FC<FieldRendererProps>> = {
  text: TextField,
  number: NumberField,
  select: SelectField,
  textarea: TextareaField,
  checkbox: CheckboxField,
  "converter-ratio": ConverterRatioField,
  'event-condition-group': EventConditionGroup,
  'event-effect-group': EventEffectGroup,
  "generate-event-graph": GenerateEventGraphField,
  "enum-editor": ({ field, value, onChange }) => (
    <EnumEditor
      label={field.label}
      values={Array.isArray(value) ? value : []}
      onChange={(vals) => onChange(field.key, vals)}
    />
  ),
  "array-editor": ({ field, value, onChange }) => (
    <ArrayEditor
      label={field.label}
      items={Array.isArray(value) ? value : []}
      onChange={(items) => onChange(field.key, items)}
    />
  ),
  "probabilistic-effects": ({ field, value, onChange, disabled, context }) => (
    <ProbabilisticEffectsEditor
      label={field.label}
      effects={Array.isArray(value) ? value : []}
      onChange={(effects) => onChange(field.key, effects)}
      disabled={disabled}
      context={context}
    />
  ),
  "converter-prob-effects": ({ field, value, onChange }) => (
    <ConverterProbEffectsEditor
      effects={Array.isArray(value) ? value : []}
      onChange={(effects) => onChange(field.key, effects)}
    />
  ),
  custom: CustomField,
};
```


## frontend\app\features\forms\dynamic-form.tsx

```tsx
import React from "react";
import type { AnyField } from "@schema/types";

import { TabsFieldRenderer } from "./components/renderers/tabs-field-renderer";
import { ArraySubFormRenderer } from "./components/renderers/array-sub-form-renderer";
import { fieldRenderers } from "./registry/field-registry";
import { useFormField } from "./hooks/use-form-field";
import { FormSection } from "./components/form-section";
import { cn } from "@/lib/utils";

interface DynamicFormProps {
  schema: { fields: AnyField[] };
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}

interface FormFieldItemProps {
  field: AnyField;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}

const FormFieldItem: React.FC<FormFieldItemProps> = ({
  field,
  data,
  onChange,
  context,
}) => {
  const {
    visible,
    leafProps,
    onChange: fieldOnChange,
  } = useFormField(field, data, onChange, context);

  if (!visible) return null;

  const layout = (field as { layout?: { colSpan?: number; className?: string; inline?: boolean } }).layout || {};
  const colSpan = layout.colSpan || 1;
  const isInline = layout.inline === true;

  if (field.type === "tabs") {
    return (
      <div
        className="xl:col-span-2"
        key={`tabs-${field.tabs[0]?.value}`}
      >
        <TabsFieldRenderer
          key={`tabs-${field.tabs[0].value}`}
          field={field}
          data={data}
          onChange={onChange}
          context={context}
        />
      </div>
    );
  }

  if (field.type === "array-subform") {
    return (
      <div className="xl:col-span-2" key={field.key}>
        <ArraySubFormRenderer
          key={field.key}
          field={field}
          data={data}
          onChange={onChange}
          context={context}
        />
      </div>
    );
  }

  const Renderer = fieldRenderers[field.type];

  if (!Renderer) return null;

  // Для inline не оборачиваем в FormSection и не вкладываем в grid-ячейку
  if (isInline) {
    return (
      <div key={(field as { key?: string }).key} className={cn("contents", layout.className)}>
        <Renderer
          key={field.key}
          field={field}
          value={leafProps!.value}
          disabled={leafProps!.disabled}
          onChange={fieldOnChange!}
          context={context}
          data={data} /> {/* без FormSection */}
      </div>
    );
  }

  if (field.type === "event-condition-group" || field.type === "event-effect-group") {
    return (
      <div
        key={(field as { key?: string }).key}
        className={cn(
          colSpan === 2 && "2xl:col-span-2",
          colSpan === 3 && "2xl:col-span-3",
          layout.className
        )}
      >
        <Renderer
          key={field.key}
          field={field}
          value={leafProps!.value}
          disabled={leafProps!.disabled}
          onChange={fieldOnChange!}
          context={context}
          data={data} /> 
      </div>
    );
  }

  return (
    <div
      key={(field as { key?: string }).key}
      className={cn(
        colSpan === 2 && "2xl:col-span-2",
        colSpan === 3 && "2xl:col-span-3",
        layout.className
      )}
    >
      <FormSection>
        <Renderer
          key={field.key}
          field={field}
          value={leafProps!.value}
          disabled={leafProps!.disabled}
          onChange={fieldOnChange!}
          context={context}
          data={data}
        />
      </FormSection>
    </div>
  );
};

export const DynamicForm: React.FC<DynamicFormProps> = ({
  schema,
  data,
  onChange,
  context,
}) => {
  // Группируем поля по group (если group === undefined, считаем своей группой)
  const groups: Record<string, AnyField[]> = {};
  for (const field of schema.fields) {
    const groupName = (field as { group?: string }).group || "__default__";
    if (!groups[groupName]) groups[groupName] = [];
    groups[groupName].push(field);
  }

  return (
    <div className="space-y-6">
      {Object.entries(groups).map(([groupName, fields]) => (
        <div
          key={groupName}
          className={
            groupName === "__default__"
              ? ""
              : "rounded-xl border bg-white p-4 space-y-4"
          }
        >
          {groupName !== '__default__' && <h3 className="text-sm font-semibold">{groupName}</h3>}
          <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
            {fields.map((field) => (
              <FormFieldItem
                key={(field as { key?: string }).key || field.type}
                field={field}
                data={data}
                onChange={onChange}
                context={context}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
```


## frontend\app\features\forms\field-render-props.ts

```ts
import { LeafField } from "@schema/types";

export type FieldRendererProps = {
  field: LeafField;
  value: unknown;
  onChange: (key: string, value: unknown) => void;
  disabled?: boolean;
  context?: unknown;
  data?: Record<string, unknown>;
};
```


## frontend\app\features\node-details\components\generate-event-graph-button.tsx

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { useStore } from "@store/store";
import { Operator, Scope, ValueMode } from "shared";

interface GenerateEventGraphButtonProps {
  data: Record<string, unknown>;
  context: {
    nodeId?: string;
  };
}

export const GenerateEventGraphButton: React.FC<GenerateEventGraphButtonProps> = ({ data, context }) => {
  const addEventSubgraph = useStore((state) => state.addEventSubgraph);
  const nodeId = context?.nodeId;

  const handleClick = () => {
    if (!addEventSubgraph || !nodeId) {
      console.warn("addEventSubgraph or nodeId missing");
      return;
    }

    addEventSubgraph(
      {
        eventName: (data.name as string) || "",
        operator: (data.effectOperator === "+" ? Operator.Plus : Operator.Minus),
        targetEntityId: data.targetEntityId as string | null,
        targetStateId: data.effectTargetStateId as string | null,
        stateScope: (data.effectTargetStateScope as Scope) || Scope.Self,
        valueMode: (data.effectValueMode as ValueMode) || ValueMode.Literal,
        literalValue: data.effectLiteralValue as number | undefined,
        valueStateScope: data.effectValueStateScope as Scope | undefined,
        valueStateId: data.effectValueStateId as string | null,
      },
      nodeId,
      { x: 0, y: 0 }
    );
  };

  return (
    <Button onClick={handleClick} variant="default" size="sm" className="w-full">
      Generate Event Graph
    </Button>
  );
};
```


## frontend\app\features\node-details\components\node-details-analytics.tsx

```tsx
export const NodeDetailsAnalytics = () => (
  <div>
    <h4 className="font-semibold mb-2">Analytics</h4>
    <div className="bg-gray-50 p-2 rounded text-sm text-gray-600">
      Simulation data will appear here.
    </div>
  </div>
);
```


## frontend\app\features\node-details\components\node-details-form.tsx

```tsx
import { NodeFormSchema } from "@/lib/schema-form/types";
import { DynamicForm } from "../../forms/dynamic-form";

export const NodeDetailsForm = ({
  schema,
  data,
  onChange,
  context,
}: {
  schema: NodeFormSchema;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}) => (
  <DynamicForm schema={schema} data={data} onChange={onChange} context={context} />
);
```


## frontend\app\features\node-details\components\node-details-header.tsx

```tsx
// features/node-details/components/NodeDetailsHeader.tsx
export const NodeDetailsHeader = ({ nodeType, onClose }: { nodeType: string; onClose: () => void }) => (
  <div className="flex justify-between items-center mb-4">
    <h3 className="font-bold text-lg capitalize">{nodeType} Properties</h3>
    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✖</button>
  </div>
);
```


## frontend\app\features\node-details\hooks\use-node-details-panel.ts

```ts
import { useMemo, useCallback } from "react";
import { useStore } from "@store/store";
import { useNodeDetails } from "@shared-hooks/node-details/use-node-details";
import { useNodeEditor } from "@/app/features/nodes/context/node-editor-context";
import { buildSchema, buildContext } from "../model/node-details.model";

// Stable no-op functions to prevent recreation on each render
const NOOP = () => {};

export function useNodeDetailsPanel() {
  // Always call all hooks unconditionally
  const { isOpen, nodeId, nodeType, closeDetails } = useNodeDetails();
  const editorContext = useNodeEditor();
  const isTemplate = !!editorContext;

  // Global store hooks
  const globalNode = useStore((state) => state.nodes.find((n) => n.id === nodeId));
  const globalUpdateNodeData = useStore((state) => state.updateNodeData);
  const globalDeleteNode = useStore((state) => state.deleteNode);
  const globalGetNodes = useStore((state) => state.getNodes);
  const globalCreateChildPool = useStore((state) => state.createChildPool);
  const globalAddEventSubgraph = useStore((state) => state.addEventSubgraph);

  // Memoize node for template mode (avoid recomputing on every render if nodes array unchanged)
  const templateNode = useMemo(() => {
    if (!isTemplate || !editorContext || !nodeId) return null;
    const nodes = editorContext.getNodes();
    return nodes.find((n) => n.id === nodeId) || null;
  }, [isTemplate, editorContext, nodeId]);

  // Decide which values to use based on context
  const node = isTemplate ? templateNode : globalNode;
  const updateNodeData = isTemplate ? editorContext!.updateNodeData : globalUpdateNodeData;
  const deleteNode = isTemplate ? editorContext!.deleteNode : globalDeleteNode;
  const getNodes = isTemplate ? editorContext!.getNodes : globalGetNodes;

  // Stable callbacks for template mode (no-ops)
  const createChildPool = useCallback(
    isTemplate ? NOOP : globalCreateChildPool,
    [isTemplate, globalCreateChildPool]
  );
  const addEventSubgraph = useCallback(
    isTemplate ? NOOP : globalAddEventSubgraph,
    [isTemplate, globalAddEventSubgraph]
  );

  // Build entity names list (depends on getNodes)
  const entityNames = useMemo(() => {
    const allNodes = getNodes();
    if (!Array.isArray(allNodes)) return [];
    return allNodes
      .filter((n) => n.type === "entityNode")
      .map((n) => ({ value: n.data?.name as string, label: n.data?.name as string }))
      .filter((o) => o.value);
  }, [getNodes]);

  // Build the form schema (memoized)
  const schema = useMemo(
    () => buildSchema(nodeType, entityNames, node?.data?.name as string, isTemplate),
    [nodeType, entityNames, node?.data?.name, isTemplate]
  );

  // Build context for dynamic form (memoized)
  const context = useMemo(
    () =>
      buildContext(
        nodeId,
        node?.data,
        createChildPool,
        deleteNode,
        getNodes,
        addEventSubgraph,
        node?.data?.name as string,
        node?.data?.expanded as boolean ?? false
      ),
    [nodeId, node?.data, createChildPool, deleteNode, getNodes, addEventSubgraph]
  );

  const handleChange = useCallback(
    (key: string, value: unknown) => {
      if (nodeId) {
        updateNodeData(nodeId, { [key]: value });
      }
    },
    [nodeId, updateNodeData]
  );

  return {
    isOpen,
    node,
    nodeId,
    nodeType,
    schema,
    context,
    handleChange,
    closeDetails,
  };
}
```


## frontend\app\features\node-details\model\node-details.model.ts

```ts
// features/node-details/model/node-details.model.ts
import { AnyField, NodeFormSchema } from "@schema/types";
import { formSchemas } from "@schema/form-schemas";
import { Node, XYPosition } from "@xyflow/react";
import { AnyNodeData } from "@/app/features/nodes/model/node.types";
import { StateType } from "@shared-types/node-details-types";
import { Operator, Scope, ValueMode } from "shared";

// ------------- вспомогательная: рекурсивная замена listType опций -------------
function mapFields<T extends AnyField>(
  fields: T[],
  entityNames: { value: string; label: string }[],
  currentEntityName?: string
): T[] {
  return fields.map((field) => {
    if (field.type === "tabs") {
      return {
        ...field,
        tabs: field.tabs.map((tab) => ({
          ...tab,
          fields: mapFields(tab.fields, entityNames, currentEntityName),
        })),
      } as unknown as T;
    }

    if (field.type === "array-subform") {
      return {
        ...field,
        itemSchema: {
          fields: mapFields(field.itemSchema.fields, entityNames, currentEntityName),
        },
      } as unknown as T;
    }

    if (
      field.type === "select" &&
      (field.key === "listType" || field.key?.endsWith?.(".listType"))
    ) {
      const filteredOptions = currentEntityName
        ? entityNames.filter((opt) => opt.value !== currentEntityName)
        : entityNames;

      return {
        ...field,
        props: {
          ...field.props,
          options: filteredOptions.length ? filteredOptions : [],
        },
      } as unknown as T;
    }

    if (field.type === "select" && field.key === "targetEntityId") {
      return {
        ...field,
        props: {
          ...field.props,
          options: [
            { value: "", label: "Self (affects this entity)" },
            ...entityNames,
          ],
        },
      } as unknown as T;
    }

    return field;
  });
}

export function buildSchema(
  nodeType: string | null,
  entityNames: { value: string; label: string }[],
  currentEntityName?: string,
  isTemplate = false
): NodeFormSchema | null {
  if (!nodeType || !formSchemas[nodeType]) return null;
  
  const base = formSchemas[nodeType];
  // In template mode, remove fields that are not relevant (e.g., "generate-event-graph")
  const fields = isTemplate
    ? base.fields.filter((field) => field.type !== "generate-event-graph")
    : base.fields;
  const enrichedFields = mapFields(fields, entityNames, currentEntityName);
  
  return { ...base, fields: enrichedFields };
}

export function buildContext(
  nodeId: string | null,
  nodeData: Record<string, unknown> | null | undefined,
  createChildPool: (
    parentEntityId: string,
    entityName: string,
    expanded: boolean,
    stateData: StateType,
    position: XYPosition
  ) => void,
  deleteNode: (id: string) => void,
  getNodes: () => Node[],
  addEventSubgraph: (
    params: {
      eventName: string;
      operator: Operator;
      targetEntityId: string | null;
      targetStateId: string | null;
      stateScope: Scope;
      valueMode: ValueMode;
      literalValue?: number;
      valueStateScope?: Scope;
      valueStateId?: string | null;
    },
    parentEntityId: string,
    basePosition: XYPosition
  ) => void,
  entityName?: string,
  expanded?: boolean
) {
  return {
    createChildPool,
    deleteNode,
    getNodes,
    addEventSubgraph,
    nodeId,
    entityName: entityName ?? (nodeData?.name as string) ?? "",
    expanded: expanded ?? (nodeData?.expanded as boolean) ?? false,
    statesLength: (nodeData?.states as unknown[] | undefined)?.length ?? 0,
  };
}
```


## frontend\app\features\node-details\node-details-modal.tsx

```tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Info } from "lucide-react";
import { cn } from "@/lib/utils";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { NodeDetailsAnalytics } from "./components/node-details-analytics";
import { NodeDetailsForm } from "./components/node-details-form";
import { useNodeDetailsPanel } from "./hooks/use-node-details-panel";

const EXIT_ANIMATION_DURATION = 180;

const formatNodeType = (nodeType?: string | null) => {
  if (!nodeType) return "Node";
  const cleaned = nodeType.replace(/Node$/, "").trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "Node";
};

const getNodeDisplayName = (node: { id: string; data?: Record<string, unknown> } | null) => {
  if (!node) return "Node details";
  const name = node.data?.name;
  const label = node.data?.label;
  if (typeof name === "string" && name.trim()) return name.trim();
  if (typeof label === "string" && label.trim()) return label.trim();
  return `Node ${node.id.slice(0, 8)}`;
};

export const NodeDetailsModal = () => {
  const { isOpen, node, nodeType, schema, context, handleChange, closeDetails } = useNodeDetailsPanel();
  const [persistedState, setPersistedState] = useState<{
    node: typeof node;
    schema: typeof schema;
    nodeType: typeof nodeType;
    context: typeof context;
  } | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen && node && schema) {
      setPersistedState({ node, schema, nodeType, context });
      setIsClosing(false);
    }
  }, [isOpen, node, schema, nodeType, context]);

  useEffect(() => {
    if (!isOpen && persistedState) {
      setIsClosing(true);
      const timeout = setTimeout(() => {
        setPersistedState(null);
        setIsClosing(false);
      }, EXIT_ANIMATION_DURATION);
      return () => clearTimeout(timeout);
    }
  }, [isOpen, persistedState]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  const activeNode = node ?? persistedState?.node ?? null;
  const activeSchema = schema ?? persistedState?.schema ?? null;
  const activeContext = context ?? persistedState?.context;
  const activeNodeType = nodeType ?? persistedState?.nodeType ?? null;

  const title = useMemo(() => getNodeDisplayName(activeNode), [activeNode]);
  const typeLabel = useMemo(() => formatNodeType(activeNodeType), [activeNodeType]);

  const handleFormChange = useCallback(
    (path: string, value: unknown) => {
      handleChange(path, value);
      setShowSaved(true);
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => setShowSaved(false), 1200);
    },
    [handleChange]
  );

  const shouldRenderContent = (isOpen || isClosing) && !!activeNode && !!activeSchema;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeDetails()}>
      {shouldRenderContent && (
        <SheetContent
          side="right"
          className="flex h-full flex-col p-0 sm:max-w-none"
          showCloseButton={false}
          style={{
            maxWidth: "40rem",
            width: "40rem",
          }}
        >
          <SheetHeader className="border-b px-6 py-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <SheetTitle className="truncate text-xl font-semibold tracking-tight">
                  Node details
                </SheetTitle>
                <SheetDescription className="mt-1 text-sm text-muted-foreground">
                  Changes are saved automatically.
                </SheetDescription>
              </div>
              <div className="ml-4 flex items-center gap-2">
                <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium">
                  {typeLabel}
                </div>
              </div>
            </div>
          </SheetHeader>

          <Tabs defaultValue="properties" className="flex flex-1 flex-col overflow-hidden">
            <TabsList className="bg-transparent px-5">
              <TabsTrigger value="properties">Properties</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1 h-72">
              <TabsContent value="properties" className="m-0 p-5">
                <Card className="border shadow-sm">
                  <CardHeader>
                    <CardTitle>Node properties</CardTitle>
                    <CardDescription>
                      Configure node behavior and simulation parameters.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {activeSchema && activeNode && (
                      <NodeDetailsForm
                        schema={activeSchema}
                        data={activeNode.data}
                        onChange={handleFormChange}
                        context={activeContext}
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="m-0 p-5">
                <Card className="border shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Info className="h-4 w-4 text-muted-foreground" />
                      <CardTitle>Analytics</CardTitle>
                    </div>
                    <CardDescription>
                      Runtime and simulation metrics for this node.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <NodeDetailsAnalytics />
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </SheetContent>
      )}
    </Sheet>
  );
};
```


## frontend\app\features\nodes\components\draggable-node-wrapper.tsx

```tsx
import React from 'react';
import { useNodeDragDrop } from '../hooks/use-node-drag-drop';
import { DraggableNode as BaseDraggableNode } from './draggable-node'; // переиспользуем старый, но можно переписать
import { LucideIcon } from 'lucide-react';

interface DraggableNodeWrapperProps {
  nodeType: string;
  className?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
  tooltipLabel?: string;
}

export const DraggableNodeWrapper: React.FC<DraggableNodeWrapperProps> = ({
  nodeType,
  className,
  icon,
  children,
  tooltipLabel,
}) => {
  const { handleDrop } = useNodeDragDrop();
  return (
    <BaseDraggableNode
      className={className}
      nodeType={nodeType}
      onDrop={handleDrop}
      icon={icon}
      tooltipLabel={tooltipLabel}
    >
      {children}
    </BaseDraggableNode>
  );
};
```


## frontend\app\features\nodes\components\draggable-node.tsx

```tsx
// app/features/nodes/components/draggable-node.tsx
import { useDraggable } from "@neodrag/react";
import { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { XYPosition } from "@xyflow/react";
import { LucideIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useStore } from "@/app/store/store";

interface DraggableNodeProps {
  className?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
  nodeType: string;
  onDrop: (nodeType: string, position: XYPosition) => void;
  tooltipLabel?: string;
  tooltipClassName?: string;
  payload?: unknown;
}

export function DraggableNode({
  className,
  icon: Icon,
  children,
  nodeType,
  onDrop,
  tooltipLabel,
  tooltipClassName,
  payload,
}: DraggableNodeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [cloneSize, setCloneSize] = useState({ width: 0, height: 0 });

  const { startDragging, stopDragging } = useStore();

  // Глобальный курсор
  useEffect(() => {
    document.body.style.cursor = isDragging ? "grabbing" : "";

    return () => {
      document.body.style.cursor = "";
    };
  }, [isDragging]);

  useDraggable(ref as React.RefObject<HTMLElement>, {
    axis: 'none',
    onDragStart: ({ event }: { event: MouseEvent }) => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        setCloneSize({ width: rect.width, height: rect.height });
        setDragOffset({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        });
      }

      setIsDragging(true);
      setDragPosition({ x: event.clientX, y: event.clientY });
      startDragging({
        type: nodeType,
        payload,
      });
    },
    onDrag: ({ event }: { event: MouseEvent }) => {
      setDragPosition({ x: event.clientX, y: event.clientY });
    },
    onDragEnd: ({ event }: { event: MouseEvent }) => {
      setIsDragging(false);
      if (onDrop) {
        onDrop(nodeType, { x: event.clientX, y: event.clientY });
      }
      stopDragging();
    },
  });

  // Содержимое элемента (общее для оригинала и клона)
  const content = children ? children : Icon ? <Icon /> : null;

  return (
    <>
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              ref={ref}
              className={cn(
                "cursor-grab select-none transition-opacity duration-150 z-50",
                isDragging && "opacity-0", // оригинал полностью прозрачен при перетаскивании
                className
              )}
            >
              {content}
            </div>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>{tooltipLabel}</p>
            <p>Drag to canvas</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Клон-призрак – рендерим через портал в body, чтобы не обрезался сайдбаром */}
      {isDragging &&
        createPortal(
          <div
            className="fixed pointer-events-none z-[100]"
            style={{
              left: dragPosition.x - dragOffset.x,
              top: dragPosition.y - dragOffset.y,
              width: cloneSize.width,
              height: cloneSize.height,
              opacity: 0.8,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              transform: "rotate(2deg)", // лёгкий наклон для эффекта
              transition: "none",
            }}
          >
            {/* Можно использовать те же стили, что и у оригинала, но с добавками */}
            <div className={cn(className, "cursor-grabbing")}>{content}</div>
          </div>,
          document.body
        )}
    </>
  );
}
```


## frontend\app\features\nodes\components\editable-name-toolbar.tsx

```tsx
// app/components/nodes/common/editable-name-toolbar.tsx
import { NodeToolbar, Position } from '@xyflow/react';
import { useEffect, useState } from 'react';

interface EditableNameToolbarProps {
  onNameChange: (name: string) => void;
  initialName?: string;
}

export const EditableNameToolbar = ({onNameChange, initialName = '' }: EditableNameToolbarProps) => {
  const [editingValue, setEditingValue] = useState(initialName);

  useEffect(() => {
    setEditingValue(initialName);
  }, [initialName]);


  return (
    <NodeToolbar isVisible={true} position={Position.Bottom} offset={0} className="nodrag nopan">
      <input
        value={editingValue}
        onChange={(e) => {
          const next = e.target.value;
          setEditingValue(next);
          onNameChange(next);
        }}
        className="bg-transparent border-none text-xs font-bold text-center"
        style={{ minWidth: '100px', width: 'auto' }}
      />
    </NodeToolbar>
  );
};
```


## frontend\app\features\nodes\components\node-content.tsx

```tsx
import { LucideIcon } from "lucide-react";
import React from "react";

interface NodeContentProps {
  iconComponent: LucideIcon | undefined;
  label: string;
  children?: React.ReactNode;
  hideLabel?: boolean; // новый проп
}

export const NodeContent: React.FC<NodeContentProps> = ({ iconComponent: Icon, label, children, hideLabel = false  }) => (
  <>
    <div className="text-lg font-bold mb-1 flex items-center gap-1">
      {hideLabel && Icon && <Icon size={20} />}
      {!hideLabel && <span>{label}</span>}
    </div>
    {children && <div className="mt-1 w-full">{children}</div>}
  </>
);
```


## frontend\app\features\nodes\components\node-info-toolbar.tsx

```tsx
// app/components/nodes/common/node-info-toolbar.tsx
import { NodeToolbar, Position } from '@xyflow/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { InfoField } from '@/lib/node-info-fields';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface NodeInfoToolbarProps {
  fields: InfoField[];
}

export const NodeInfoToolbar = ({ fields }: NodeInfoToolbarProps) => {
  if (fields.length === 0) return null;

  return (
    <NodeToolbar isVisible={true} position={Position.Top} offset={10} className="nodrag nopan">
      <div className="bg-gray-800 text-white text-xs rounded-md shadow-md max-w-[300px]">
        {fields.map((field, idx) => {
          if (field.collapsible) {
            return (
              <Collapsible key={field.key} className="bg-[#1e2939] shadow-none border-b border-gray-700 last:border-b-0">
                <CollapsibleTrigger className="bg-[#1e2939] flex items-center text-white justify-between w-full px-3 py-1.5 text-xs font-medium hover:bg-gray-700 transition-colors">{field.key}</CollapsibleTrigger>
                <CollapsibleContent className="px-3 pb-1.5 space-y-0.5 bg-[#1e2939]">
                {field.items.map((item, i) => (
                  <div key={i} className="text-gray-300 text-xs pl-2">
                    • {item}
                  </div>
                ))}
                </CollapsibleContent>
              </Collapsible>
            );
          }
          return (
            <div
              key={idx}
              className="flex justify-between gap-3 px-3 py-1.5 border-b border-gray-700 last:border-b-0"
            >
              <span className="font-medium opacity-80">{field.key}:</span>
              <span>{field.value}</span>
            </div>
          );
        })}
      </div>
    </NodeToolbar>
  );
};
```


## frontend\app\features\nodes\components\node-menu.tsx

```tsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNodeEditor } from "../context/node-editor-context";

interface NodeMenuProps {
  nodeId: string;
  onEdit: () => void;
  onDelete: () => void;
}

export const useContextMenu = () => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const open = (e: React.MouseEvent) => {
    e.preventDefault();
    setPosition({ x: e.clientX, y: e.clientY });
    setVisible(true);
  };

  const close = () => setVisible(false);

  return { visible, position, menuRef, open, close };
};

export const NodeMenu: React.FC<NodeMenuProps & { visible: boolean; position: { x: number; y: number }; menuRef: React.RefObject<HTMLDivElement | null>; onClose: () => void }> = ({
  nodeId,
  onEdit,
  onDelete,
  visible,
  position,
  menuRef,
  onClose,
}) => {
  const editorContext = useNodeEditor();
  
  if (!visible) return null;

  const handleEdit = () => {
    onEdit();
    onClose();
  };

  const handleDelete = () => {
    onDelete();
    onClose();
  };

  const isTemplateEditor =
    editorContext?.isTemplateEditor === true;

  return createPortal(
    <div
      ref={menuRef}
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
        backgroundColor: "white",
        border: "1px solid #ccc",
        borderRadius: "4px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
        zIndex: 10000,
        pointerEvents: "auto",
      }}
      className="nopan"
    >
      {!isTemplateEditor && (<div onClick={handleEdit} style={{ padding: "4px 8px", cursor: "pointer" }}>
        Edit
      </div>)}
      <div onClick={handleDelete} style={{ padding: "4px 8px", cursor: "pointer" }}>
        Delete
      </div>
    </div>,
    document.body,
  );
};
```


## frontend\app\features\nodes\components\node-shell.tsx

```tsx
import React from "react";
import { Handle, Position } from "@xyflow/react";
import { StructType } from "shared";
import { cn } from "@/lib/utils";

interface NodeShellProps {
  nodeId: string;
  struct: StructType;
  styleClasses: string;
  sizeStyle: React.CSSProperties;
  modifierStyle?: React.CSSProperties;
  children: React.ReactNode;
  showTarget?: boolean;
  showSource?: boolean;
}

export const NodeShell: React.FC<NodeShellProps> = ({
  struct,
  styleClasses,
  sizeStyle,
  modifierStyle,
  children,
  showTarget = true,
  showSource = true,
}) => {
  return (
    <>
      {showTarget && <Handle type="target" position={Position.Left} />}
      {showSource && <Handle type="source" position={Position.Right} />}
      <div className={cn(styleClasses)} style={{ ...sizeStyle, ...modifierStyle }}>
        {children}
      </div>
    </>
  );
};
```


## frontend\app\features\nodes\components\node-toolbars.tsx

```tsx
import React from 'react';
import { EditableNameToolbar } from './editable-name-toolbar';
import { NodeInfoToolbar } from './node-info-toolbar';
import { InfoField } from '@/lib/node-info-fields';

interface NodeToolbarsProps {
  initialName?: string;
  infoFields: InfoField[];
  handleNameChange: (name: string) => void;
}

export const NodeToolbars: React.FC<NodeToolbarsProps> = ({ handleNameChange, initialName, infoFields }) => {
  return (
    <>
      <EditableNameToolbar onNameChange={handleNameChange} initialName={initialName} />
      <NodeInfoToolbar fields={infoFields} />
    </>
  );
};
```


## frontend\app\features\nodes\components\node-view.tsx

```tsx
import React, { useCallback } from "react";
import { NodeResizer } from "@xyflow/react";
import { useNodeModel } from "../hooks/use-node-model";
import { AnyNode } from "../model/node.types";
import { NodeShell } from "./node-shell";
import { NodeContent } from "./node-content";
import { NodeMenu, useContextMenu } from "./node-menu";
import { useNodeController } from "../hooks/use-node-controller";
import { NodeToolbars } from "./node-toolbars";
import { StructType } from "shared";
import { useStore } from "@/app/store/store";
import { useNodeEditor } from "../context/node-editor-context";

interface NodeViewProps {
  node: AnyNode;
  selected: boolean;
  children?: React.ReactNode;
  showTargetOverride?: boolean;
  showSourceOverride?: boolean;
}

export const NodeView: React.FC<NodeViewProps> = ({
  node,
  selected,
  children,
  showTargetOverride,
  showSourceOverride,
}) => {
  const model = useNodeModel(node, selected);
  const { handleEdit, handleDelete } = useNodeController(node.id, node.type);
  const menu = useContextMenu();

  const editorContext = useNodeEditor();

  const setNodeName = useStore(
    (state) => state.setNodeName,
  );

  const { struct, styleClasses, sizeStyle, modifierStyle, icon, label, name, infoFields } =
    model;

  const handleNameChange = useCallback(
    (name: string) => {
      if (editorContext) {
        editorContext.updateNodeName(node.id, name);
        return;
      }

      setNodeName(node.id, name);
    },
    [editorContext, node.id, setNodeName],
  );

const showTarget = showTargetOverride ?? (struct !== StructType.Entity);
const showSource = showSourceOverride ?? (struct !== StructType.End && struct !== StructType.Entity);

  const shouldShowLabel = node.type === 'poolNode' || node.type === 'referenceNode';

  return (
    <div onDoubleClick={handleEdit} onContextMenu={menu.open}>
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={40} minHeight={40} />
      <NodeShell
        nodeId={node.id}
        struct={struct}
        styleClasses={styleClasses}
        sizeStyle={sizeStyle}
        modifierStyle={modifierStyle}
        showTarget={showTarget}
        showSource={showSource}
      >
        <NodeContent iconComponent={icon} label={label} hideLabel={!shouldShowLabel}>
          {children}
        </NodeContent>
      </NodeShell>
      <NodeToolbars handleNameChange={handleNameChange} initialName={name} infoFields={infoFields} />
      <NodeMenu
        onEdit={handleEdit}
        onDelete={handleDelete}
        visible={menu.visible}
        position={menu.position}
        menuRef={menu.menuRef}
        onClose={menu.close}
        nodeId={node.id}      />
    </div>
  );
};
```


## frontend\app\features\nodes\components\reference-node-view.tsx

```tsx
import React from 'react';
import { NodeResizer } from '@xyflow/react';
import { NodeView } from './node-view';
import { AnyNode } from '../model/node.types';
import { StructType } from "shared";

interface ReferenceNodeViewProps {
  node: AnyNode;
  selected: boolean;
}

export const ReferenceNodeView: React.FC<ReferenceNodeViewProps> = ({ node, selected }) => {
  // Приводим data к ReferenceNodeData
  const targetNodeName = node.data.targetNodeName as string || 'Ref';
  const modifiedNode = {
    ...node,
    data: {
      ...node.data,
      struct: StructType.Pool,
      label: node.data.label || `Ref: ${targetNodeName}`,
      name: targetNodeName,
    },
  };
  return (
    <div className="opacity-60">
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={45} minHeight={45} />
      <NodeView node={modifiedNode} selected={selected} />
    </div>
  );
};
```


## frontend\app\features\nodes\components\spec-node-view.tsx

```tsx
import React, { useState, useEffect } from "react";
import { NodeResizer, useStore as useReactFlowStore } from "@xyflow/react";
import { NodeView } from "./node-view";
import { useNodeDetails } from "../hooks/use-node-details";
import { AnyNode } from "../model/node.types";
import { StructType } from "shared";
import { useStore } from "@store/store";
import { useParentBoundingBox } from "../hooks/use-parent-bounding-box";

interface SpecNodeViewProps {
  node: AnyNode;
  selected: boolean;
}

export const SpecNodeView: React.FC<SpecNodeViewProps> = ({ node, selected }) => {
  const { openDetails } = useNodeDetails();
  const { updateNodeData, getNodes, setNodes } = useStore();
  const struct = node.data.struct as StructType;

  // Determine if this node type can be expanded (has internal nodes)
  const isExpandable = [StructType.Entity, StructType.State, StructType.Event, StructType.Rule].includes(struct);
  const isExpanded = node.data.expanded ?? false;

  const handleExpandCollapse = () => {
    if (!isExpandable) return;
    const newExpanded = !isExpanded;
    const allNodes = getNodes();
    const updatedNodes = allNodes.map((n) => {
      if (n.id === node.id) {
        updateNodeData(n.id, { expanded: newExpanded });
        return { ...n, data: { ...n.data, expanded: newExpanded } };
      }
      // If this is an Entity, hide/show child pools
      if (struct === StructType.Entity && n.parentId === node.id) {
        updateNodeData(n.id, { hidden: !newExpanded });
        return { ...n, data: { ...n.data, hidden: !newExpanded } };
      }
      // For State/Event/Rule, we may not have special child hiding logic yet, but we can still toggle a flag.
      // The NodeView can conditionally show children based on expanded.
      return n;
    });
    //setNodes(updatedNodes);
    //updateNodeData(node.id, { expanded: newExpanded });
  };

  const handleEdit = () => {
    const type = node.type?.replace(/Node$/, "").toLowerCase() || "";
    openDetails(node.id, type);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isExpandable) {
      const action = window.confirm("Expand/Collapse? OK for Expand/Collapse, Cancel for Edit");
      if (action) handleExpandCollapse();
      else handleEdit();
    } else {
      handleEdit();
    }
  };

  // Динамический размер родителя
  useParentBoundingBox(node.id, node.data.expanded ?? false, 20);

  return (
    <div onDoubleClick={handleEdit} onContextMenu={handleContextMenu}>
      <NodeResizer color="#4A90E2" isVisible={selected} minWidth={40} minHeight={40} />
      <NodeView node={node} selected={selected}>
        {/* Optionally, if we want to render children inside the node when expanded, we could add a custom area */}
      </NodeView>
    </div>
  );
};
```


## frontend\app\features\nodes\context\node-editor-context.tsx

```tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { Edge, Node } from "@xyflow/react";

type NodeEditorContextValue = {
  isTemplateEditor: boolean;

  getNodes: () => Node[];

  updateNodeData: (
    nodeId: string,
    data: Record<string, unknown>,
  ) => void;

  updateNodeName: (nodeId: string, name: string) => void;

  deleteNode: (nodeId: string) => void;

  setNodes?: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges?: React.Dispatch<React.SetStateAction<Edge[]>>;
};

const NodeEditorContext =
  createContext<NodeEditorContextValue | null>(null);

export const useNodeEditor = () => useContext(NodeEditorContext);

type Props = {
  nodes: Node[];
  edges: Edge[];

  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;

  children: React.ReactNode;
};

export const NodeEditorProvider: React.FC<Props> = ({
  nodes,
  edges,
  setNodes,
  setEdges,
  children,
}) => {
  const updateNodeData = useCallback(
    (nodeId: string, data: Record<string, unknown>) => {
      setNodes((prev) =>
        prev.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  ...data,
                },
              }
            : node,
        ),
      );
    },
    [setNodes],
  );

  const updateNodeName = useCallback(
    (nodeId: string, name: string) => {
      setNodes((prev) =>
        prev.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  name,
                },
              }
            : node,
        ),
      );
    },
    [setNodes],
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((prev) =>
        prev.filter((node) => node.id !== nodeId),
      );

      setEdges((prev) =>
        prev.filter(
          (edge) =>
            edge.source !== nodeId &&
            edge.target !== nodeId,
        ),
      );
    },
    [setNodes, setEdges],
  );

  const value = useMemo<NodeEditorContextValue>(
    () => ({
      isTemplateEditor: true,
      getNodes: () => nodes,
      updateNodeData,
      updateNodeName,
      deleteNode,
      setNodes,
      setEdges,
    }),
    [
      nodes,
      updateNodeData,
      updateNodeName,
      deleteNode,
      setNodes,
      setEdges,
    ],
  );

  return (
    <NodeEditorContext.Provider value={value}>
      {children}
    </NodeEditorContext.Provider>
  );
};
```


## frontend\app\features\nodes\factories\node-creator.registry.ts

```ts
import { Node } from "@xyflow/react";
import { StructType } from "shared";

export interface NodeCreator {
  supports(struct: StructType): boolean;
  create(
    id: string,
    position: { x: number; y: number },
    struct?: StructType
  ): Node;
}

export class SourceNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Source;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "sourceNode",
      data: {
        label: "0",
        struct: StructType.Source,
        name: "",
        triggerEvent: "",
      },
    };
  }
}

export class PoolNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Pool;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "poolNode",
      data: {
        label: "0",
        struct: StructType.Pool,
        name: "",
        type: "int",
        range: [0, 100],
        enumValues: [],
        listType: "",
        maxItems: 5,
        initialValue: 0,
        value: 0,
        const: false,
      },
    };
  }
}

export class ConverterNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Converter;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "converterNode",
      data: {
        label: "0",
        struct: StructType.Converter,
        name: "",
      },
    };
  }
}

export class GateNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Gate;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "gateNode",
      data: {
        label: "0",
        struct: StructType.Gate,
        name: "",
        gateType: "probabilistic",
      },
    };
  }
}

export class DelayNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Delay;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "delayNode",
      data: {
        label: "0",
        struct: StructType.Delay,
        name: "",
        delaySteps: 1,
      },
    };
  }
}

export class EndNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.End;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "endNode",
      data: {
        label: "0",
        struct: StructType.End,
        name: "",
        endType: "win",
      },
    };
  }
}

export class TriggerNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Trigger;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "triggerNode",
      data: {
        label: "0",
        struct: StructType.Trigger,
        name: "",
        triggerEvent: "",
      },
    };
  }
}

export class EntityNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Entity;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "entityNode",
      data: {
        label: "0",
        struct: StructType.Entity,
        expanded: false,
        name: "",
        states: [],
        events: [],
      },
    };
  }
}

export class StateNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.State;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "stateNode",
      data: {
        label: "0",
        struct: StructType.State,
        name: "",
        valueType: "int",
        range: [0, 100],
        listType: "",
        maxItems: 5,
        initialValue: 0,
      },
    };
  }
}

export class EventNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Event;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "eventNode",
      data: {
        label: "0",
        struct: StructType.Event,
        name: "",
        requires: "",
        effect: "",
        probability: 0.5,
      },
    };
  }
}

export class RuleNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Rule;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "ruleNode",
      data: {
        label: "0",
        struct: StructType.Rule,
        name: "",
        when: "",
        effect: "",
      },
    };
  }
}

export class OperatorNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return struct === StructType.Operator;
  }
  create(id: string, position: { x: number; y: number }): Node {
    return {
      id,
      position,
      type: "operatorNode",
      data: {
        label: "0",
        struct: StructType.Operator,
        operator: "X",
      },
    };
  }
}

export class DefaultNodeCreator implements NodeCreator {
  supports(struct: StructType) {
    return true;
  }
  create(
    id: string,
    position: { x: number; y: number },
    struct?: StructType
  ): Node {
    const structVal = struct ?? StructType.Pool;
    return {
      id,
      position,
      type: structVal.toLowerCase() + "Node",
      data: {
        label: "0",
        struct: structVal,
        name: "",
      },
    };
  }
}

export class NodeCreatorRegistry {
  private static instance: NodeCreatorRegistry;
  private creators: NodeCreator[] = [];
  private fallback: DefaultNodeCreator = new DefaultNodeCreator();

  private constructor() {
    this.creators.push(new SourceNodeCreator());
    this.creators.push(new PoolNodeCreator());
    this.creators.push(new ConverterNodeCreator());
    this.creators.push(new GateNodeCreator());
    this.creators.push(new DelayNodeCreator());
    this.creators.push(new EndNodeCreator());
    this.creators.push(new TriggerNodeCreator());
    this.creators.push(new EntityNodeCreator());
    this.creators.push(new StateNodeCreator());
    this.creators.push(new EventNodeCreator());
    this.creators.push(new RuleNodeCreator());
    this.creators.push(new OperatorNodeCreator());
  }

  public static getInstance(): NodeCreatorRegistry {
    if (!NodeCreatorRegistry.instance) {
      NodeCreatorRegistry.instance = new NodeCreatorRegistry();
    }
    return NodeCreatorRegistry.instance;
  }

  public createNode(
    struct: StructType,
    id: string,
    position: { x: number; y: number }
  ): Node {
    const creator = this.creators.find((c) => c.supports(struct));
    if (creator) {
      return creator.create(id, position, struct);
    }
    return this.fallback.create(id, position, struct);
  }
}
```


## frontend\app\features\nodes\hooks\use-node-controller.ts

```ts
import { useCallback } from "react";
import { useNodeDetails } from "../hooks/use-node-details";
import { useStore } from "@store/store";

export const useNodeController = (nodeId: string, nodeType?: string) => {
  const { openDetails } = useNodeDetails();
  const deleteNode = useStore((state) => state.deleteNode);

  const handleEdit = useCallback(() => {
    const type = nodeType?.replace(/Node$/, "").toLowerCase() || "";
    if (type) openDetails(nodeId, type);
  }, [nodeId, nodeType, openDetails]);

  const handleDelete = useCallback(() => {
    deleteNode(nodeId);
  }, [nodeId, deleteNode]);

  return { handleEdit, handleDelete };
};
```


## frontend\app\features\nodes\hooks\use-node-details.ts

```ts
// Можно переиспользовать существующий хук из shared/hooks/node-details/use-node-details.ts
// Или сделать фасад:
import { useNodeDetails as useNodeDetailsStore } from '@shared-hooks/node-details/use-node-details';

export const useNodeDetails = () => {
  const { openDetails, closeDetails, isOpen, nodeId, nodeType } = useNodeDetailsStore();
  return { openDetails, closeDetails, isOpen, nodeId, nodeType };
};
```


## frontend\app\features\nodes\hooks\use-node-drag-drop.ts

```ts
import { useCallback } from 'react';
import { useReactFlow, XYPosition } from '@xyflow/react';
import { useStore } from '@store/store';
import { StructType } from "shared";
import { getFlowElement } from '@shared-adapters/dom.adapter';

export const useNodeDragDrop = () => {
  const { addNode } = useStore();
  const { screenToFlowPosition } = useReactFlow();

  const handleDrop = useCallback(
    (nodeType: string | StructType, screenPosition: XYPosition) => {
      const flow = getFlowElement();
      const flowRect = flow?.getBoundingClientRect();
      const isInFlow =
        flowRect &&
        screenPosition.x >= flowRect.left &&
        screenPosition.x <= flowRect.right &&
        screenPosition.y >= flowRect.top &&
        screenPosition.y <= flowRect.bottom;

      if (!isInFlow) return;

      const position = screenToFlowPosition(screenPosition);
      let struct: StructType | undefined;
      if (typeof nodeType === 'string') {
        // преобразование типа узла (из toolbar) в StructType
        const mapping: Record<string, StructType> = {
          source: StructType.Source,
          pool: StructType.Pool,
          consumer: StructType.Consumer,
          converter: StructType.Converter,
          gate: StructType.Gate,
          random: StructType.Random,
          delay: StructType.Delay,
          trigger: StructType.Trigger,
          end: StructType.End,
          entity: StructType.Entity,
          state: StructType.State,
          event: StructType.Event,
          rule: StructType.Rule,
          operator: StructType.Operator,
        };
        struct = mapping[nodeType];
      } else {
        struct = nodeType;
      }

      if (struct !== undefined) {
        addNode(struct, position);
      }
    },
    [addNode, screenToFlowPosition]
  );

  return { handleDrop };
};
```


## frontend\app\features\nodes\hooks\use-node-model.ts

```ts
import { useMemo } from 'react';
import { AnyNode, AnyNodeData } from '../model/node.types';
import { getExpandedNodeSize, getNodeInfoFields } from '../model/node.model';
import { nodeConfig } from '@/app/shared/config/node-config';

export const useNodeModel = (node: AnyNode, selected: boolean) => {
  const data = node.data;
  const struct = data.struct;
  const toBeDeleted = data.toBeDeleted ?? false;

  const styleClasses = useMemo(() => {
    let base = nodeConfig[struct.toLowerCase()].style;
    if (data.deadlocked) {
      base = base.replace(/border-[a-z]+-\d+/, '') + " border-red-500 ring-2 ring-red-400/50 shadow-[0_0_15px_rgba(239,68,68,0.7)]";
    } else if (data.highlighted) {
      base = base.replace(/border-[a-z]+-\d+/, '') + " border-blue-500 ring-2 ring-blue-400/50 shadow-[0_0_15px_rgba(59,130,246,0.7)]";
    }
    return `${base} flex flex-col items-center justify-center p-3 transition-all shadow-md`;
  }, [struct, data.deadlocked, data.highlighted]);

  const icon = useMemo(() => nodeConfig[struct.toLowerCase()].icon, [struct]);
  const sizeStyle = useMemo(() => getExpandedNodeSize(data), [data]);

  const modifierStyle = useMemo(() => {
    if (data.clusterColor) {
      return { borderColor: data.clusterColor, borderWidth: '3px' } as React.CSSProperties;
    }
    return {} as React.CSSProperties;
  }, [data.clusterColor]);

  const infoFields = useMemo(() => getNodeInfoFields(struct, data), [struct, data]);

  return {
    struct,
    label: data.label ?? '',
    name: data.name ?? '',
    toBeDeleted,
    selected,
    styleClasses,
    icon,
    sizeStyle,
    modifierStyle,
    infoFields,
    expanded: data.expanded,
  };
};
```


## frontend\app\features\nodes\hooks\use-parent-bounding-box.ts

```ts
// app/features/nodes/hooks/use-parent-bounding-box.ts
import { useEffect, useRef } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useStore } from '@/app/store/store';

export const useParentBoundingBox = (parentId: string, enabled: boolean, padding = 20) => {
  const { getNodes, updateNodeData } = useStore();
  const { getNode } = useReactFlow(); // получаем узел с актуальными measured

  useEffect(() => {
    if (!enabled) return;

    const nodes = getNodes();
    const children = nodes.filter((node) => node.parentId === parentId);
    if (children.length === 0) {
      updateNodeData(parentId, { width: 60, height: 60 });
      return;
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    children.forEach((child) => {
      // Используем getNode из react-flow, чтобы получить актуальные measured
      const rfNode = getNode(child.id);
      const width = rfNode?.measured?.width ?? child.measured?.width ?? 60;
      const height = rfNode?.measured?.height ?? child.measured?.height ?? 60;
      const x = child.position.x;
      const y = child.position.y;

      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + width);
      maxY = Math.max(maxY, y + height);
    });

    if (!isFinite(minX)) return;

    const newWidth = Math.max(60, maxX - minX + padding * 2);
    const newHeight = Math.max(60, maxY - minY + padding * 2);

    updateNodeData(parentId, { width: newWidth, height: newHeight });
  }, [enabled, parentId, getNodes, updateNodeData, getNode, padding]);
};
```


## frontend\app\features\nodes\model\node.model.ts

```ts
import { StructType } from "shared";
import { AnyNodeData, EntityNodeData } from './node.types';
import { generateInfoFields, InfoField } from '@/lib/node-info-fields';

// Функция получения динамических размеров для Expanded Entity
export const getExpandedNodeSize = (data: AnyNodeData, defaultMin = 200, defaultHeight = 150) => {
  const struct = data.struct;
  if (![StructType.Entity, StructType.State, StructType.Event, StructType.Rule].includes(struct)) {
    return { minWidth: 60, minHeight: 60 };
  }
  if (!data.expanded) return { minWidth: 60, minHeight: 60 };

  // Если есть динамически вычисленные ширина/высота, используем их
  if (typeof data.width === 'number' && typeof data.height === 'number') {
    return { minWidth: data.width, minHeight: data.height };
  }

  // For Entity, count states; for others, maybe count something else.
  // For simplicity, we'll use a fixed expanded size for non-Entity Spec nodes.
  if (struct === StructType.Entity) {
    const statesCount = (data as EntityNodeData).states?.length ?? 0;
    if (statesCount === 0) return { minWidth: defaultMin, minHeight: defaultHeight };
    const cols = Math.ceil(Math.sqrt(statesCount));
    const rows = Math.ceil(statesCount / cols);
    const step = 80;
    const padding = 20;
    return {
      minWidth: padding + cols * step + padding,
      minHeight: padding + rows * step + padding,
    };
  }
  // For State, Event, Rule – use a reasonable default expanded size
  return { minWidth: 200, minHeight: 150 };
};

// Формирование InfoField (можно делегировать существующей generateInfoFields)
// Для чистоты модели оставим заглушку, но в реальности импортируем из lib/node-info-fields
export const getNodeInfoFields = (struct: StructType, data: AnyNodeData): InfoField[] => {
  // Импортируем существующий генератор, чтобы не дублировать 200 строк
  return generateInfoFields(struct, data);
};

// Стили для активного / мигающего / удалённого узла
export const getNodeStyleModifiers = (
  isActive: boolean,
  isBlinking: boolean,
  toBeDeleted: boolean,
  selected: boolean
): React.CSSProperties => {
  return {
    opacity: toBeDeleted ? 0.3 : 1,
    boxShadow: isActive ? '0 0 0 4px #fbbf24' : undefined,
    animation: isBlinking ? 'blink 0.25s ease-in-out 2' : undefined,
    outline: selected ? '2px solid #3b82f6' : undefined,
    outlineOffset: selected ? '2px' : undefined,
  };
};
```


## frontend\app\features\nodes\model\node.types.ts

```ts
import { Node } from '@xyflow/react';
import { StructType } from "shared";
import { StateType, EventType } from '@shared-types/node-details-types';
import { AbstractStateType, EndType, GateType } from "shared";

// Базовые данные для любого узла
export interface BaseNodeData {
  struct: StructType;
  label?: string;
  name?: string;
  toBeDeleted?: boolean;
  hidden?: boolean;        // для дочерних узлов (pool внутри Entity)
  expanded?: boolean;      // для Entity
  parentEntityId?: string; // для дочерних pool
  stateId?: string;        // связь с состоянием Entity
  deadlocked?: boolean;
  highlighted?: boolean;
  clusterColor?: string;
  [key: string]: unknown;
}

// Специфичные узлы – пересекаются с BaseNodeData, можно расширять
export interface SourceNodeData extends BaseNodeData {
  generationRate: number;
  distributionType?: string;
  triggerEvent?: string;
  mean?: number;
  stddev?: number;
  rate?: number;
  startTurn?: number;
  interval?: number;
}

export interface PoolNodeData extends BaseNodeData {
  type: AbstractStateType;
  range?: [number, number];
  enumValues?: string[];
  listType?: string;
  maxItems?: number;
  initialValue?: number;
  value?: number;
  sendAmount?: number;
  const?: boolean;
}

export interface ConverterNodeData extends BaseNodeData {
  conversionIn: number;
  conversionOut: number;
  converterProbEffects?: Array<{ id: string; conversionIn: number; conversionOut: number; probability: number }>;
}

export interface GateNodeData extends BaseNodeData {
  gateType: GateType;
  condition?: string;
}

export interface DelayNodeData extends BaseNodeData {
  delaySteps: number;
}

export interface EndNodeData extends BaseNodeData {
  endType: EndType;
}

export interface TriggerNodeData extends BaseNodeData {
  triggerEvent: string;
}

export interface ConsumerNodeData extends BaseNodeData {
  consumptionAmount: number;
}

export interface EntityNodeData extends BaseNodeData {
  states?: StateType[];
  events?: EventType[];
  expanded: boolean;
}

export interface StateNodeData extends BaseNodeData {
  valueType: AbstractStateType;
  range?: [number, number];
  enumValues?: string[];
  listType?: string;
  maxItems?: number;
  initialValue?: number;
}

export interface EventNodeData extends BaseNodeData {
  requires: string;
  effect: string;
  probabilisticEffects?: Array<{ id: string; effect: string; probability: number }>;
  cooldown?: number;
  probabilityOverrides?: Record<string, number>;
}

export interface RuleNodeData extends BaseNodeData {
  when: string;
  effect: string;
}

export interface OperatorNodeData extends BaseNodeData {
  operator: 'X' | 'F' | 'G' | 'U';
}

export interface ReferenceNodeData extends BaseNodeData {
  targetNodeId: string;
  targetNodeName?: string;
}

// Объединённый тип для всех узлов
export type AnyNodeData = 
  | SourceNodeData
  | PoolNodeData
  | ConverterNodeData
  | GateNodeData
  | DelayNodeData
  | EndNodeData
  | TriggerNodeData
  | ConsumerNodeData
  | EntityNodeData
  | StateNodeData
  | EventNodeData
  | RuleNodeData
  | OperatorNodeData
  | ReferenceNodeData;

export type AnyNode = Node<AnyNodeData>;
```


## frontend\app\features\nodes\index.tsx

```tsx
import { NodeProps } from '@xyflow/react';
import { AnyNode } from './model/node.types';
import { NodeView } from './components/node-view';
import { ReferenceNodeView } from './components/reference-node-view';
import { SpecNodeView } from './components/spec-node-view';

// Обёртка, передающая props как { node, selected }
const wrapNode = (Component: React.ComponentType<{ node: AnyNode; selected: boolean }>) => {
  const Wrapped = (props: NodeProps<AnyNode>) => {
    // props содержит { id, data, selected, ... } от ReactFlow
    // Нам нужно передать node={props} и selected={props.selected ?? false}
    const node: AnyNode = {
      id: props.id,
      position: { x: props.positionAbsoluteX ?? 0, y: props.positionAbsoluteY ?? 0 },
      data: props.data,
      type: props.type,
      selected: props.selected,
      parentId: props.parentId,
      dragging: props.dragging,
    };
    return <Component node={node} selected={props.selected ?? false} />;
  };
  Wrapped.displayName = `Wrapped${Component.displayName || Component.name || 'Component'}`;
  return Wrapped;
};

export const nodeTypes = {
  sourceNode: wrapNode(NodeView),
  poolNode: wrapNode(NodeView),
  consumerNode: wrapNode(NodeView),
  converterNode: wrapNode(NodeView),
  gateNode: wrapNode(NodeView),
  randomNode: wrapNode(NodeView),
  delayNode: wrapNode(NodeView),
  triggerNode: wrapNode(NodeView),
  endNode: wrapNode(NodeView),
  entityNode: wrapNode(SpecNodeView),
  stateNode: wrapNode(SpecNodeView),
  eventNode: wrapNode(SpecNodeView),
  ruleNode: wrapNode(SpecNodeView),
  operatorNode: wrapNode(NodeView),
  referenceNode: wrapNode(ReferenceNodeView),
};

// Экспортируем также сами компоненты на случай, если нужно 
export * from './model/node.types';
export * from './hooks/use-node-model';
export * from './hooks/use-node-drag-drop';
export * from './hooks/use-node-details';
```


## frontend\app\features\templates\components\template-canvas.tsx

```tsx
"use client";

import React, { useCallback, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  useReactFlow,
  Node,
  Edge,
  Connection,
  NodeTypes,
  BackgroundVariant,
  XYPosition,
  OnNodesChange,
  OnEdgesChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { nodeTypes as globalNodeTypes } from "@/app/features/nodes";
import { edgeTypes } from "@/app/features/edges";
import { StructType } from "shared";
import { nanoid } from "nanoid";
import { useStore } from "@/app/store/store";
import { NodeLibraryPanel } from "../../canvas/components/node-library-panel";
import { UnifiedCanvasHud } from "../../canvas/components/unified-canvas-hud";
import { Eraser } from "../../canvas/components/eraser";

const customNodeTypes: NodeTypes = {
  ...globalNodeTypes,
};

interface TemplateCanvasProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: (params: Connection) => void;
  onAddNode: (nodeType: string, position: { x: number; y: number }) => void;
  onAddReferenceNode?: (node: Node) => void;
  onAddTemplate?: (templateId: string, position: { x: number; y: number }) => void;
  onDeleteNode: (nodeId: string) => void;
  onScreenToFlowPositionReady?: (fn: (pos: XYPosition) => XYPosition) => void;
  isEraserActive?: boolean;
  setIsEraserActive?: (active: boolean) => void;
}

export const TemplateCanvas: React.FC<TemplateCanvasProps> = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onAddNode,
  onAddReferenceNode,
  onAddTemplate,
  onScreenToFlowPositionReady,
  isEraserActive = false,
  setIsEraserActive,
}) => {
  const { screenToFlowPosition } = useReactFlow();
  const { draggedItem } = useStore();

  useEffect(() => {
    if (onScreenToFlowPositionReady) {
      onScreenToFlowPositionReady(screenToFlowPosition);
    }
  }, [screenToFlowPosition, onScreenToFlowPositionReady]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      console.log("DROP: ", draggedItem);

      if (!draggedItem) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // TEMPLATE
      if (draggedItem.type === "template") {
        onAddTemplate?.(
          (draggedItem.payload as { templateId: string }).templateId,
          position
        );
        return;
      }

      // REFERENCE POOL
      if (draggedItem.type === "reference") {
        const { poolId, poolName } = draggedItem.payload as { poolId: string; poolName: string };

        onAddReferenceNode?.({
          id: nanoid(),
          type: "referenceNode",
          position,
          data: {
            struct: StructType.Pool,
            targetNodeId: poolId,
            targetNodeName: poolName,
            label: poolName,
            name: poolName,
          },
        });

        return;
      }

      // NORMAL NODE
      onAddNode(draggedItem.type, position);
    },
    [
      draggedItem,
      screenToFlowPosition,
      onAddNode,
      onAddReferenceNode,
      onAddTemplate,
    ]
  );

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full" style={{ minHeight: 400 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={customNodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        defaultEdgeOptions={{
          type: "positionable-edge",
          style: { stroke: "#888", strokeWidth: 2 },
          data: { type: "bezier", positionHandlers: [] },
        }}
      >
        <Background variant={BackgroundVariant.Dots} gap={12} size={3} />
        <MiniMap />
        <Controls />
        {isEraserActive && <Eraser />}
        <UnifiedCanvasHud
          isEraserActive={isEraserActive}
          setIsEraserActive={setIsEraserActive || (() => {})}
        />
        <Panel position="top-right" className="bg-white p-2 rounded shadow-md">
          <div className="text-xs text-muted-foreground">
            Drag atomic nodes from the left toolbar or templates from the right sidebar.
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};
```


## frontend\app\features\templates\components\template-card.tsx

```tsx
// app/features/templates/components/template-card.tsx

"use client";

import React from "react";
import { DraggableNode } from "@/app/features/nodes/components/draggable-node";
import { TemplatePreview } from "../model/template.types";
import { cn } from "@/lib/utils";
import { Edit, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@store/store";
import { useTemplateInstantiation } from "../hooks/use-template-instantiation";
import { XYPosition } from "@xyflow/react";
import { isInsideFlow } from "@shared-utils/flow-position";

interface TemplateCardProps {
  template: TemplatePreview;
  onDragStart?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  className?: string;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onDragStart,
  onEdit,
  onDuplicate,
  onDelete,
  className,
}) => {
  const { instantiateTemplate } = useTemplateInstantiation();

  const handleDrop = async (nodeType: string, screenPosition: XYPosition) => {
    // nodeType is "template" – we ignore it, use the template id from payload
    if (!isInsideFlow(screenPosition)) return;

    const state = useStore.getState();
    const isSimulation = state.selectedTab === "simulation";
    const screenToFlowPosition = isSimulation
      ? state.simulationScreenToFlowPosition
      : state.templateScreenToFlowPosition;

    if (!screenToFlowPosition) {
      console.warn("No screenToFlowPosition available for current canvas");
      return;
    }

    const flowPosition = screenToFlowPosition(screenPosition);
    if (isSimulation) {
      await instantiateTemplate(template.id, flowPosition);
    } else {
      const expandFn = state.templateExpandTemplate;
      if (expandFn) {
        expandFn(template.id, flowPosition);
      } else {
        console.warn("Template expander not available for template canvas");
      }
    }
  };

  return (
    <DraggableNode
      className={cn(
        "bg-white border rounded-md p-2 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing",
        className
      )}
      nodeType="template"
      onDrop={handleDrop}
      tooltipLabel={`Drag to add template: ${template.name}`}
      payload={{ templateId: template.id }}
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center text-blue-700">
          📦
        </div>
        <div className="flex-1">
          <div className="font-medium text-sm">{template.name}</div>
          <div className="text-xs text-gray-500">{template.category}</div>
        </div>
      </div>
      <div className="text-xs text-gray-400 truncate mt-1">{template.description}</div>
      <div className="flex justify-end gap-1 mt-2">
        {onEdit && (
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onEdit}>
            <Edit className="h-3 w-3" />
          </Button>
        )}
        {onDuplicate && (
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onDuplicate}>
            <Copy className="h-3 w-3" />
          </Button>
        )}
        {onDelete && (
          <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={onDelete}>
            <Trash2 className="h-3 w-3" />
          </Button>
        )}
      </div>
    </DraggableNode>
  );
};
```


## frontend\app\features\templates\components\template-editor-view.tsx

```tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ReactFlowProvider, useReactFlow, XYPosition } from "@xyflow/react";
import { Save, X } from "lucide-react";

import { useTemplateEditor, TemplateNodeKind } from "../hooks/use-template-editor";
import { useTemplateExpander } from "../hooks/use-template-expander";
import { TemplateCanvas } from "./template-canvas";
import { NodeEditorProvider } from "@/app/features/nodes/context/node-editor-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { StructType } from "shared";
import { getNodeTypeFromStruct } from "@/app/shared/config/node-config";
import { useStore } from "@/app/store/store";
import { ActiveCanvasProvider } from "@/lib/active-canvas-context";
import { NodeDetailsModal } from "@/app/features/node-details/node-details-modal";

export const TemplateEditorView = () => {
  const {
    editorNodes,
    setEditorNodes,
    editorEdges,
    setEditorEdges,
    name,
    setName,
    description,
    setDescription,
    category,
    setCategory,
    nodeType,
    setNodeType,
    isDirty,
    isEditing,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNodeToTemplate,
    deleteNodeFromTemplate,
    saveTemplate,
    cancel,
  } = useTemplateEditor();

  const setTemplateScreenToFlowPosition = useStore((state) => state.setTemplateScreenToFlowPosition);
  const setTemplateAddNode = useStore((state) => state.setTemplateAddNode);
  const setTemplateExpandTemplate = useStore((state) => state.setTemplateExpandTemplate);
  const templateScreenToFlowPositionRef = useRef<((pos: XYPosition) => XYPosition) | null>(null);

  // Register template functions when they become available
  useEffect(() => {
    if (templateScreenToFlowPositionRef.current) {
      setTemplateScreenToFlowPosition(templateScreenToFlowPositionRef.current);
    }
    setTemplateAddNode((struct: StructType, position: XYPosition) => {
      const nodeTypeKey = getNodeTypeFromStruct(struct);
      console.log("addNodeToTemplate", nodeTypeKey, position);
      if (nodeTypeKey) addNodeToTemplate(nodeTypeKey, position);
    });
    // return () => {
    //   setTemplateScreenToFlowPosition(null);
    //   setTemplateAddNode(null);
    // };
  }, [addNodeToTemplate, setTemplateAddNode, setTemplateScreenToFlowPosition]);

  // Pass a callback to TemplateCanvas to receive its screenToFlowPosition
  const handleScreenToFlowPositionReady = useCallback((fn: (pos: XYPosition) => XYPosition) => {
    templateScreenToFlowPositionRef.current = fn;
    setTemplateScreenToFlowPosition(fn);
  }, [setTemplateScreenToFlowPosition]);

  const { expandTemplate } = useTemplateExpander();

  const handleAddTemplate = useCallback(
    (templateId: string, flowPosition: { x: number; y: number }) => {
      const result = expandTemplate(templateId, flowPosition, editorNodes, editorEdges);
      setEditorNodes(result.nodes);
      setEditorEdges(result.edges);
    },
    [expandTemplate, editorNodes, editorEdges, setEditorNodes, setEditorEdges],
  );

  useEffect(() => {
    setTemplateExpandTemplate(handleAddTemplate);
    return () => setTemplateExpandTemplate(null);
  }, [expandTemplate, editorNodes, editorEdges, setEditorNodes, setEditorEdges, setTemplateExpandTemplate, handleAddTemplate]);

  const { screenToFlowPosition: stored  } = useReactFlow();

  const activeCanvasValue = useMemo(() => ({
    screenToFlowPosition: (pos: XYPosition) => stored(pos),
    addNode: (struct: StructType, position: XYPosition) => {
      // Convert struct to nodeTypeKey (e.g., StructType.Pool -> 'pool')
      const nodeTypeKey = getNodeTypeFromStruct(struct);
      if (nodeTypeKey) addNodeToTemplate(nodeTypeKey, position);
    },
  }), [stored, addNodeToTemplate]);

  const [isEraserActive, setIsEraserActive] = useState(false);
  
  return (
    <ActiveCanvasProvider value={activeCanvasValue}>
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden m-4">
        <CardHeader className="border-b px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">
                {isEditing ? "Edit Template" : "Create Template"}
              </CardTitle>
              <div className="text-xs text-muted-foreground">
                Build a reusable template and drop nested templates directly onto this canvas.
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isDirty && <span className="text-xs text-amber-600">Unsaved changes</span>}
              <Button onClick={saveTemplate} size="sm" className="gap-2">
                <Save className="h-4 w-4" />
                Save Template
              </Button>
              <Button onClick={cancel} size="sm" variant="outline" className="gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid min-h-0 flex-1 gap-4 overflow-hidden p-4 xl:grid-cols-[360px_1fr]">
          <ScrollArea className="min-h-0">
            <div className="space-y-4 pr-3">
              <div className="space-y-2">
                <Label htmlFor="template-name">Name</Label>
                <Input
                  id="template-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Template name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-category">Category</Label>
                <Input
                  id="template-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Category"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-node-type">Node Type</Label>
                <select
                  id="template-node-type"
                  value={nodeType}
                  onChange={(e) => setNodeType(e.target.value as TemplateNodeKind)}
                  className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="entity">Entity</option>
                  <option value="state">State</option>
                  <option value="event">Event</option>
                  <option value="rule">Rule</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-description">Description</Label>
                <Textarea
                  id="template-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this template does"
                  className="min-h-28"
                />
              </div>

              <Separator />
              <div className="text-xs text-muted-foreground">
                Atomic nodes from the left toolbar and templates from the right sidebar can both
                be dropped onto the editor canvas.
              </div>
            </div>
          </ScrollArea>

          <div className="flex flex-col min-h-0 overflow-hidden rounded-xl border">
            <NodeEditorProvider
              nodes={editorNodes}
              edges={editorEdges}
              setNodes={setEditorNodes}
              setEdges={setEditorEdges}
            >
              <ReactFlowProvider key="editor-flow">
                <div className="flex-1 min-h-0">
                <TemplateCanvas
                  nodes={editorNodes}
                  edges={editorEdges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onAddNode={addNodeToTemplate}
                  onAddTemplate={handleAddTemplate}
                  onDeleteNode={deleteNodeFromTemplate}
                  onScreenToFlowPositionReady={handleScreenToFlowPositionReady}
                  isEraserActive={isEraserActive}
                  setIsEraserActive={setIsEraserActive}
                />
                </div>
              </ReactFlowProvider>
              <NodeDetailsModal />
            </NodeEditorProvider>
          </div>
        </CardContent>
      </Card>
    </div>
    </ActiveCanvasProvider>
  );
};
```


## frontend\app\features\templates\components\template-library-sidebar.tsx

```tsx
"use client";

import { useCallback } from "react";
import { Plus, Library, PanelRightClose, PanelRightOpen } from "lucide-react";
import { useTemplateLibrary } from "../hooks/use-template-library";
import { TemplateCard } from "./template-card";
import { useStore } from "@/app/store/store";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarProvider,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";
import { cn } from "@/lib/utils";

export const TemplateLibrarySidebar = () => {
  const { previews, duplicateTemplate, removeTemplate, openTemplateEditor } = useTemplateLibrary();
  const { open, toggle } = useRightSidebar();
  const setSelectedTab = useStore((state) => state.setSelectedTab);

  const handleNewTemplate = useCallback(() => {
    openTemplateEditor(null);
    setSelectedTab("templates");
  }, [openTemplateEditor, setSelectedTab]);

  const handleEdit = useCallback(
    (templateId: string) => {
      openTemplateEditor(templateId);
      setSelectedTab("templates");
    },
    [openTemplateEditor, setSelectedTab],
  );

  return (
    <>

      {/* Сам сайдбар – обычный блок в потоке, анимируем ширину */}
      <div
        className={cn(
          "border-l bg-background transition-all duration-300 overflow-hidden",
          open ? "w-96" : "w-0"
        )}
      >
        <div className="w-96 h-full flex flex-col">
          <div className="border-b px-3 py-3">
            <div className="flex items-center gap-2">
              <Library className="h-4 w-4" />
              <div className="text-sm font-semibold">Template Library</div>
            </div>
          </div>

          <div className="p-3">
            <Button onClick={handleNewTemplate} className="w-full justify-start gap-2" size="sm">
              <Plus className="h-4 w-4" />
              New Template
            </Button>
          </div>
          <Separator />

          <div className="flex-1 overflow-hidden">
            <div className="px-3 py-2 text-xs font-medium text-muted-foreground">
              Available templates
            </div>
            <ScrollArea className="h-[calc(100vh-10rem)] px-3 pb-3">
              {previews.length === 0 ? (
                <div className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
                  No templates yet.
                </div>
              ) : (
                previews.map((preview) => (
                  <TemplateCard
                    key={preview.id}
                    template={preview}
                    onEdit={() => handleEdit(preview.id)}
                    onDuplicate={() => duplicateTemplate(preview.id)}
                    onDelete={() => removeTemplate(preview.id)}
                  />
                ))
              )}
            </ScrollArea>
          </div>
        </div>
      </div>
    </>
  );
};
```


## frontend\app\features\templates\components\template-sidebar-trigger.tsx

```tsx
"use client";

import { PanelRightOpen, PanelRightClose } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRightSidebar } from "@/components/ui/right-sidebar-provider";

export function TemplateSidebarTrigger() {
  const { open, toggle } = useRightSidebar();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggle}
    >
      {open ? (
        <PanelRightClose className="h-4 w-4" />
      ) : (
        <PanelRightOpen className="h-4 w-4" />
      )}
    </Button>
  );
}
```


## frontend\app\features\templates\hooks\use-template-editor.ts

```ts
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Connection,
  Edge,
  Node,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  NodeChange,
  EdgeChange,
} from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";
import { useStore } from "@store/store";
import { nodeConfig } from "@shared-config/node-config";
import { StructType } from "shared";
import {
  TemplateDefinition,
  TemplateEdge,
  TemplateNode,
} from "../model/template.types";
import { useTemplateExpander } from "./use-template-expander";

export type TemplateNodeKind = "entity" | "state" | "event" | "rule";

function defaultNodePayload(nodeTypeKey: string) {
  switch (nodeTypeKey) {
    case "source":
      return { generationRate: 1, distributionType: "deterministic", label: "Source", name: "" };
    case "pool":
      return { type: "int", range: [0, 100], initialValue: 0, value: 0, const: false, label: "0", name: "" };
    case "consumer":
      return { consumptionAmount: 1, label: "Consumer", name: "" };
    case "converter":
      return { conversionIn: 1, conversionOut: 1, label: "Converter", name: "" };
    case "gate":
      return { gateType: "probabilistic", label: "Gate", name: "" };
    case "delay":
      return { delaySteps: 1, label: "Delay", name: "" };
    case "end":
      return { endType: "win", label: "End", name: "" };
    case "trigger":
      return { triggerEvent: "", label: "Trigger", name: "" };
    case "entity":
      return { expanded: false, states: [], events: [], label: "Entity", name: "" };
    case "state":
      return { valueType: "int", range: [0, 100], initialValue: 0, label: "State", name: "" };
    case "event":
      return { requires: "", effect: "", probabilisticEffects: [], label: "Event", name: "" };
    case "rule":
      return { when: "", effect: "", label: "Rule", name: "" };
    case "operator":
      return { operator: "X", label: "Operator", name: "" };
    default:
      return { label: nodeTypeKey, name: "" };
  }
}

export const useTemplateEditor = () => {
  const templates = useStore((state) => state.templates);
  const editingTemplateId = useStore((state) => state.editingTemplateId);
  const addTemplate = useStore((state) => state.addTemplate);
  const updateTemplate = useStore((state) => state.updateTemplate);
  const closeTemplateEditor = useStore((state) => state.closeTemplateEditor);
  const setSelectedTab = useStore((state) => state.setSelectedTab);

  const { expandTemplate } = useTemplateExpander();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [nodeType, setNodeType] = useState<TemplateNodeKind>("entity");
  const [editorNodes, setEditorNodes] = useState<Node[]>([]);
  const [editorEdges, setEditorEdges] = useState<Edge[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  const loadedTemplateIdRef = useRef<string | null>(null);
  const addingRef = useRef(false);

  const loadBlank = useCallback(() => {
    setName("");
    setDescription("");
    setCategory("General");
    setNodeType("entity");
    setEditorNodes([]);
    setEditorEdges([]);
    setIsDirty(false);
  }, []);

  useEffect(() => {
    if (!editingTemplateId) {
      loadedTemplateIdRef.current = null;
      loadBlank();
      return;
    }

    if (loadedTemplateIdRef.current === editingTemplateId) return;

    const template = templates.find((t) => t.id === editingTemplateId);
    if (!template) return;

    loadedTemplateIdRef.current = editingTemplateId;
    setName(template.name);
    setDescription(template.description);
    setCategory(template.category);
    setNodeType(template.nodeType as TemplateNodeKind);
    setEditorNodes(
      template.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: { ...n.data },
        parentId: (n as Node).parentId,
        extent: (n as Node).extent,
      })),
    );
    setEditorEdges(
      template.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        type: "positionable-edge",
        data: { ...(e.data ?? {}) },
      })),
    );
    setIsDirty(false);
  }, [editingTemplateId, templates, loadBlank]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setEditorNodes((nds) => applyNodeChanges(changes, nds));
    setIsDirty(true);
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEditorEdges((eds) => applyEdgeChanges(changes, eds));
    setIsDirty(true);
  }, []);

  const onConnect = useCallback((params: Connection) => {
    setEditorEdges((eds) =>
      addEdge(
        {
          ...params,
          type: "positionable-edge",
          data: { type: "bezier", positionHandlers: [], toBeDeleted: false },
        },
        eds,
      ),
    );
    setIsDirty(true);
  }, []);

  const addNodeToTemplate = useCallback(
    (nodeTypeKey: string, position: { x: number; y: number }, node?: Node) => {
      if (addingRef.current) return;
      addingRef.current = true;

      console.log("addNodeToTemplate", nodeTypeKey, position, node);

      try {
        if (node) {
          setEditorNodes((prev) => [...prev, node]);
          setIsDirty(true);
          return;
        }

        const struct = nodeConfig[nodeTypeKey]?.struct;
        if (struct === undefined) return;

        const nodeId = nanoid();
        const entityNodeId = editorNodes.find((n) => n.type === "entityNode")?.id;

        const newNode: Node = {
          id: nodeId,
          type: `${nodeTypeKey}Node`,
          position,
          data: {
            struct,
            ...defaultNodePayload(nodeTypeKey),
          },
        };

        if (nodeTypeKey === "pool" && nodeType === "entity" && entityNodeId) {
          newNode.parentId = entityNodeId;
          newNode.extent = "parent";
          newNode.data = {
            ...newNode.data,
            parentEntityId: entityNodeId,
          };
        }

        setEditorNodes((prev) => [...prev, newNode]);
        setIsDirty(true);
      } finally {
        setTimeout(() => {
          addingRef.current = false;
        }, 100);
      }
    },
    [editorNodes, nodeType],
  );

  const deleteNodeFromTemplate = useCallback((nodeId: string) => {
    setEditorNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEditorEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));
    setIsDirty(true);
  }, []);

  const saveTemplate = useCallback(() => {
    if (!name.trim()) return;

    const templateNodes: TemplateNode[] = editorNodes.map((n) => ({
      id: n.id,
      type: n.type as string,
      struct: (n.data as { struct?: StructType })?.struct as StructType,
      position: n.position,
      data: { ...(n.data as Record<string, unknown>) },
    }));

    const templateEdges: TemplateEdge[] = editorEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      data: e.data ? { ...(e.data as Record<string, unknown>) } : undefined,
    }));

    const now = Date.now();
    const existing = editingTemplateId
      ? templates.find((t) => t.id === editingTemplateId)
      : undefined;

    const template: TemplateDefinition = {
      id: editingTemplateId || `template_${now}_${nanoid(6)}`,
      name,
      description,
      category,
      nodeType,
      icon: "Box",
      nodes: templateNodes,
      edges: templateEdges,
      inputPorts: existing?.inputPorts ?? [],
      outputPorts: existing?.outputPorts ?? [],
      parameters: existing?.parameters ?? [],
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    if (editingTemplateId) updateTemplate(editingTemplateId, template);
    else addTemplate(template);

    setIsDirty(false);
    closeTemplateEditor();
    setSelectedTab("simulation");
  }, [
    name,
    description,
    category,
    nodeType,
    editorNodes,
    editorEdges,
    editingTemplateId,
    templates,
    addTemplate,
    updateTemplate,
    closeTemplateEditor,
    setSelectedTab,
  ]);

  const resetEditor = useCallback(() => {
    loadedTemplateIdRef.current = null;
    loadBlank();
  }, [loadBlank]);

  const cancel = useCallback(() => {
    resetEditor();
    closeTemplateEditor();
    setSelectedTab("simulation");
  }, [resetEditor, closeTemplateEditor, setSelectedTab]);

  const isEditing = !!editingTemplateId;

  return {
    editorNodes,
    setEditorNodes,
    editorEdges,
    setEditorEdges,

    name,
    setName,
    description,
    setDescription,
    category,
    setCategory,
    nodeType,
    setNodeType,

    isDirty,
    isEditing,

    onNodesChange,
    onEdgesChange,
    onConnect,

    addNodeToTemplate,
    deleteNodeFromTemplate,

    saveTemplate,
    resetEditor,
    cancel,
  };
};
```


## frontend\app\features\templates\hooks\use-template-expander.ts

```ts
// app/features/templates/hooks/use-template-expander.ts

import { useCallback } from "react";
import { useStore } from "@store/store";
import { Node, Edge } from "@xyflow/react";
import { TemplateDefinition } from "../model/template.types";
import { StructType } from "shared";
import { nanoid } from "nanoid/non-secure";

export const useTemplateExpander = () => {
  const templates = useStore((state) => state.templates);

  const expandTemplate = useCallback(
    (
      templateId: string,
      dropPosition: { x: number; y: number },
      currentNodes: Node[],
      currentEdges: Edge[]
    ): { nodes: Node[]; edges: Edge[] } => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) {
        console.error(`Template ${templateId} not found`);
        return { nodes: currentNodes, edges: currentEdges };
      }

      // Determine the compound node type based on template.nodeType
      const specType = template.nodeType || "entity";
      let compoundNodeType = "";
      let struct: StructType;
      let defaultData = {};

      switch (specType) {
        case "entity":
          compoundNodeType = "entityNode";
          struct = StructType.Entity;
          defaultData = { expanded: true, states: [], events: [] };
          break;
        case "state":
          compoundNodeType = "stateNode";
          struct = StructType.State;
          defaultData = { valueType: "int", range: [0, 100], initialValue: 0 };
          break;
        case "event":
          compoundNodeType = "eventNode";
          struct = StructType.Event;
          defaultData = { requires: "", effect: "", probabilisticEffects: [] };
          break;
        case "rule":
          compoundNodeType = "ruleNode";
          struct = StructType.Rule;
          defaultData = { when: "", effect: "" };
          break;
        default:
          console.error(`Unsupported template type: ${specType}`);
          return { nodes: currentNodes, edges: currentEdges };
      }

      // Create the compound node
      const compoundNodeId = nanoid();
      const compoundNode: Node = {
        id: compoundNodeId,
        type: compoundNodeType,
        position: dropPosition,
        data: {
          struct,
          label: template.name,
          name: template.name,
          ...defaultData,
        },
      };

      // Create child nodes with parentId and relative positions
      const childNodes: Node[] = [];
      const idMap = new Map<string, string>();

      for (const tNode of template.nodes) {
        const newId = nanoid();
        idMap.set(tNode.id, newId);
        childNodes.push({
          id: newId,
          type: tNode.type,
          position: {
            x: dropPosition.x + tNode.position.x,
            y: dropPosition.y + tNode.position.y,
          },
          parentId: compoundNodeId,
          extent: "parent",
          data: { ...tNode.data, struct: tNode.struct },
        });
      }

      // Create edges referencing the new child IDs
      const childEdges: Edge[] = [];
      for (const tEdge of template.edges) {
        const sourceId = idMap.get(tEdge.source);
        const targetId = idMap.get(tEdge.target);
        if (sourceId && targetId) {
          childEdges.push({
            id: nanoid(),
            source: sourceId,
            target: targetId,
            type: "positionable-edge",
            data: { ...(tEdge.data || {}), type: "bezier", positionHandlers: [], toBeDeleted: false },
          });
        }
      }

      return {
        nodes: [...currentNodes, compoundNode, ...childNodes],
        edges: [...currentEdges, ...childEdges],
      };
    },
    [templates]
  );

  return { expandTemplate };
};
```


## frontend\app\features\templates\hooks\use-template-instantiation.ts

```ts
import { useCallback } from "react";
import { useStore } from "@store/store";
import { Node, XYPosition, useReactFlow } from "@xyflow/react";
import { TemplateDefinition } from "../model/template.types";
import { StructType } from "shared";
import { nanoid } from "nanoid/non-secure";
import { PoolNodeData } from "../../nodes/model/node.types";

export const useTemplateInstantiation = () => {
  const addNodes = useStore((state) => state.addNodes);
  const addEdge = useStore((state) => state.addEdge);
  const templates = useStore((state) => state.templates);
  const { fitView } = useReactFlow();

  const instantiateTemplate = useCallback(
    async (templateId: string, dropPosition: XYPosition) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) {
        console.error(`Template ${templateId} not found`);
        return;
      }

      const specType = template.nodeType || "entity";
      let compoundNodeType = "";
      let struct: StructType;
      let defaultData = {};

      switch (specType) {
        case "entity":
          compoundNodeType = "entityNode";
          struct = StructType.Entity;
          defaultData = { expanded: true, states: [], events: [] };
          break;
        case "state":
          compoundNodeType = "stateNode";
          struct = StructType.State;
          defaultData = {
            expanded: true,
            valueType: "int",
            range: [0, 100],
            initialValue: 0,
          };
          break;
        case "event":
          compoundNodeType = "eventNode";
          struct = StructType.Event;
          defaultData = {
            expanded: true,
            requires: "",
            effect: "",
            probabilisticEffects: [],
          };
          break;
        case "rule":
          compoundNodeType = "ruleNode";
          struct = StructType.Rule;
          defaultData = { expanded: true, when: "", effect: "" };
          break;
        default:
          console.error(`Unsupported template type: ${specType}`);
          return;
      }

      const compoundNodeId = nanoid();
      const compoundNode: Node = {
        id: compoundNodeId,
        type: compoundNodeType,
        position: dropPosition,
        data: {
          struct,
          label: template.name,
          name: template.name,
          ...defaultData,
          ...template.parameters?.reduce(
            (acc, p) => ({ ...acc, [p.key]: p.defaultValue }),
            {},
          ),
        },
      };

      // Create child nodes with relative positions
      const childNodes = template.nodes.map((tNode) => {
        const newId = nanoid();
        return {
          id: newId,
          type: tNode.type,
          position: {
            x: dropPosition.x + tNode.position.x,
            y: dropPosition.y + tNode.position.y,
          },
          parentId: compoundNodeId,
          extent: "parent" as const,
          data: { ...tNode.data, struct: tNode.struct },
        };
      });

      const entityPoolNodes = childNodes.filter(
        (node) => node.type === "poolNode" && node.parentId === compoundNode.id,
      );

      const generatedStates = entityPoolNodes.map((pool) => {
        const data = pool.data as Partial<PoolNodeData>;

        const poolType = data.type || "int";

        return {
          id: pool.id,
          name: data.name || "",
          type: poolType,

          range: poolType === "int" ? data.range || [0, 100] : undefined,

          enumValues: poolType === "enum" ? data.enumValues || [] : undefined,

          listType: poolType === "list" ? data.listType || "" : undefined,

          maxItems: poolType === "list" ? data.maxItems || 5 : undefined,

          initialValue:
            poolType !== "list" ? (data.initialValue ?? 0) : undefined,
        };
      });

      compoundNode.data = {
        ...compoundNode.data,
        states: generatedStates,
      };

      // Add all nodes at once
      addNodes([compoundNode, ...childNodes]);

      // Build ID map for edges
      const idMap = new Map<string, string>();
      template.nodes.forEach((tNode, idx) => {
        idMap.set(tNode.id, childNodes[idx].id);
      });

      // Add edges after nodes exist
      for (const tEdge of template.edges) {
        const sourceId = idMap.get(tEdge.source);
        const targetId = idMap.get(tEdge.target);
        if (sourceId && targetId) {
          const newEdge = {
            id: nanoid(),
            source: sourceId,
            target: targetId,
            type: "positionable-edge",
            data: {
              ...(tEdge.data || {}),
              type: "bezier",
              positionHandlers: [],
              toBeDeleted: false,
            },
          };
          addEdge(newEdge);
        }
      }

      // Ensure the new nodes are visible
      setTimeout(() => fitView({ duration: 300, padding: 0.2 }), 100);
      console.log(
        `Instantiated template "${template.name}" as ${compoundNodeType} at`,
        dropPosition,
      );
    },
    [templates, addNodes, addEdge, fitView],
  );

  return { instantiateTemplate };
};
```


## frontend\app\features\templates\hooks\use-template-library.ts

```ts
import { useCallback, useMemo } from "react";
import { useStore } from "@store/store";
import { TemplateDefinition, TemplatePreview } from "../model/template.types";

export const useTemplateLibrary = () => {
  const templates = useStore((state) => state.templates);
  const addTemplate = useStore((state) => state.addTemplate);
  const updateTemplate = useStore((state) => state.updateTemplate);
  const removeTemplate = useStore((state) => state.removeTemplate);
  const duplicateTemplate = useStore((state) => state.duplicateTemplate);
  const openTemplateEditor = useStore((state) => state.openTemplateEditor);
  const getTemplatePreviews = useStore((state) => state.getTemplatePreviews);

  const previews = useMemo(() => getTemplatePreviews(), [getTemplatePreviews, templates]);

  const getTemplate = useCallback(
    (id: string): TemplateDefinition | undefined => templates.find((t) => t.id === id),
    [templates],
  );

  return {
    templates,
    previews,
    getTemplate,
    addTemplate,
    updateTemplate,
    removeTemplate,
    duplicateTemplate,
    openTemplateEditor,
  };
};
```


## frontend\app\features\templates\model\template.types.ts

```ts
// app/features/templates/model/template.types.ts

import { StructType } from "shared";
import { XYPosition } from "@xyflow/react";

export type TemplatePortType = "source" | "target";

export interface TemplatePort {
  id: string;
  name: string;
  description?: string;
  nodeId: string;        // internal node id
  handleType: TemplatePortType;
}

export interface TemplateParameter {
  key: string;
  label: string;
  type: "number" | "text" | "boolean" | "select";
  defaultValue: unknown;
  options?: { value: string; label: string }[]; // for select
  nodeDataPath: string;  // e.g., "sourceNode.generationRate" or "nodeId.field"
}

export interface TemplateNode {
  id: string;                     // scoped within template
  type: string;                   // ReactFlow node type (e.g., "sourceNode")
  struct: StructType;
  position: XYPosition;
  data: Record<string, unknown>;
}

export interface TemplateEdge {
  id: string;
  source: string;                 // refers to TemplateNode.id
  target: string;
  data?: Record<string, unknown>;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  nodeType: "entity" | "state" | "event" | "rule"; // NEW: restrict to Spec types
  icon?: string;
  nodes: TemplateNode[];
  edges: TemplateEdge[];
  inputPorts: TemplatePort[];
  outputPorts: TemplatePort[];
  parameters: TemplateParameter[];
  createdAt: number;
  updatedAt: number;
}

export type TemplatePreview = Pick<
  TemplateDefinition,
  "id" | "name" | "description" | "category" | "icon" | "createdAt"
>;

// Helper to generate unique IDs within template instantiation
export const generateScopedId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
```


## frontend\app\shared\adapters\dom.adapter.ts

```ts
// adapters/edge-dom.adapter.ts
export const getEdgePathElement = (edgeId: string): SVGPathElement | null => {
  return document.querySelector(
    `.react-flow__edge[data-id="${edgeId}"] path`
  );
};

export const getFlowElement = () => document.querySelector('.react-flow');

export const getFlowElements = () => document.querySelectorAll('.react-flow');
```


## frontend\app\shared\config\node-config.ts

```ts
import { StructType } from "shared";
import {
  ArrowLeftRight,
  BadgeMinus,
  BadgePlus,
  Box,
  CheckCheck,
  Dices,
  Hourglass,
  Layers,
  LucideIcon,
  Play,
  Recycle,
  Scale,
  Sigma,
  Webhook,
  Zap,
} from "lucide-react";

export const nodeConfig: Record<string, {
  struct: StructType;
  style: string;
  color: string;
  icon?: LucideIcon; // optional for toolbar icon mapping
}> = {
  source: {
    struct: StructType.Source,
    style: "bg-green-100 text-green-800 hover:bg-green-200 border border-green-300 rounded-md shadow-sm",
    color: "#dcfce7",
    icon: Play,
  },
  pool: {
    struct: StructType.Pool,
    style: "bg-blue-100 text-blue-800 hover:bg-blue-200 border border-blue-300 rounded-md shadow-sm",
    color: "#dbeafe",
    icon: BadgePlus,
  },
  consumer: {
    struct: StructType.Consumer,
    style: "bg-red-100 text-red-800 hover:bg-red-200 border border-red-300 rounded-md shadow-sm",
    color: "#fee2e2",
    icon: BadgeMinus,
  },
  converter: {
    struct: StructType.Converter,
    style: "bg-purple-100 text-purple-800 hover:bg-purple-200 border border-purple-300 rounded-md shadow-sm",
    color: "#f3e8ff",
    icon: Recycle,
  },
  gate: {
    struct: StructType.Gate,
    style: "bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-300 rounded-md shadow-sm",
    color: "#fffbeb",
    icon: ArrowLeftRight,
  },
  random: {
    struct: StructType.Random,
    style: "bg-pink-100 text-pink-800 hover:bg-pink-200 border border-pink-300 rounded-md shadow-sm",
    color: "#fce7f3",
    icon: Dices,
  },
  delay: {
    struct: StructType.Delay,
    style: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200 border border-indigo-300 rounded-md shadow-sm",
    color: "#e0e7ff",
    icon: Hourglass,
  },
  trigger: {
    struct: StructType.Trigger,
    style: "bg-cyan-100 text-cyan-800 hover:bg-cyan-200 border border-cyan-300 rounded-md shadow-sm",
    color: "#cffafe",
    icon: Webhook,
  },
  end: {
    struct: StructType.End,
    style: "bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-300 rounded-md shadow-sm",
    color: "#f3f4f6",
    icon: CheckCheck,
  },
  entity: {
    struct: StructType.Entity,
    style: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300 rounded-md shadow-sm",
    color: "#d1fae5",
    icon: Box,
  },
  state: {
    struct: StructType.State,
    style: "bg-sky-100 text-sky-800 hover:bg-sky-200 border border-sky-300 rounded-md shadow-sm",
    color: "#e0f2fe",
    icon: Layers,
  },
  event: {
    struct: StructType.Event,
    style: "bg-orange-100 text-orange-800 hover:bg-orange-200 border border-orange-300 rounded-md shadow-sm",
    color: "#fff3e0",
    icon: Zap,
  },
  rule: {
    struct: StructType.Rule,
    style: "bg-violet-100 text-violet-800 hover:bg-violet-200 border border-violet-300 rounded-md shadow-sm",
    color: "#ede9fe",
    icon: Scale,
  },
  operator: {
    struct: StructType.Operator,
    style: "bg-rose-100 text-rose-800 hover:bg-rose-200 border border-rose-300 rounded-md shadow-sm",
    color: "#ffe4e6",
    icon: Sigma,
  },
};

// Helper to get node type from struct (reverse mapping)
export const getNodeTypeFromStruct = (struct: StructType): string | undefined => {
  const entry = Object.entries(nodeConfig).find(([_, v]) => v.struct === struct);
  return entry?.[0];
};
```


## frontend\app\shared\hooks\node-details\use-node-details.ts

```ts
import { isConcreteConfigOpen } from "@/lib/concrete-config-guard";
import { create } from "zustand";

interface NodeDetailsStore {
  isOpen: boolean;
  nodeId: string | null;
  nodeType: string | null;
  openDetails: (nodeId: string, nodeType: string) => void;
  closeDetails: () => void;
}

export const useNodeDetails = create<NodeDetailsStore>((set) => ({
  isOpen: false,
  nodeId: null,
  nodeType: null,
    openDetails: (nodeId, nodeType) => {
    if (isConcreteConfigOpen()) return; // блокировка
    set({ isOpen: true, nodeId, nodeType });
  },
  closeDetails: () => set({ isOpen: false, nodeId: null, nodeType: null }),
}));
```


## frontend\app\shared\types\node-details-types.ts

```ts
// Базовые общие поля
interface BaseFieldProps {
  nodeId: string;
}

export interface DataFieldProps extends BaseFieldProps {
  data: NodeDetailsData;
  onChange: (key: string, value: unknown) => void;
}

export interface NodeDetailsData {
  [key: string]: unknown;
}

export interface EntityData extends NodeDetailsData {
  name?: string;
  states?: StateType[];
  events?: EventType[];
  expanded?: boolean; // новое
}

export interface NodeDetailsPanelProps {
  isOpen: boolean;
  nodeId: string | null;
  nodeType: string | null;
  onClose: () => void;
}

export interface FieldComponentProps {
  data?: NodeDetailsData;
  onChange?: (key: string, value: unknown) => void;
  nodeId: string;
}

// Типы для вероятностных эффектов
export interface ProbabilisticEffect {
  id: string;
  effect: string;
  probability: number;
}

export interface ConverterProbEffect {
  id: string;
  conversionIn: number;
  conversionOut: number;
  probability: number;
}

// Тип для состояния (state)
export interface StateType {
  id: string;
  name: string;
  type: "int" | "enum" | "list";
  range?: [number, number];
  enumValues?: string[];
  listType?: string;
  initialValue?: number;
  maxItems?: number;
}

// Тип для события (event)
export interface EventType {
  id: string;
  name: string;
  requires: string;
  effect: string;
  probabilisticEffects: ProbabilisticEffect[];
}
```


## frontend\app\shared\types\xyflow.ts

```ts
import { Node, Edge } from "@xyflow/react";
import { StructType } from "shared";

export type ErasableNodeData = {
  label?: string;
  struct: StructType;
  name?: string;
  expanded?: boolean;
  hidden?: boolean;
  toBeDeleted?: boolean;
  // additional props for specific nodes
  [key: string]: unknown;
};

export type ErasableNode = Node<ErasableNodeData, "erasable-node">;

export type ErasableEdgeData = {
  toBeDeleted?: boolean;
  [key: string]: unknown;
};

export type ErasableEdge = Edge<ErasableEdgeData, "erasable-edge">;
```


## frontend\app\shared\utils\flow-position.ts

```ts
import { XYPosition } from "@xyflow/react";
import { getFlowElements } from "../adapters/dom.adapter";

export const isInsideFlow = (screenPos: XYPosition) => { 
  const flows = getFlowElements();
  for (const flow of flows) {
    const flowRect = flow.getBoundingClientRect();
    if (
      screenPos.x >= flowRect.left &&
      screenPos.x <= flowRect.right &&
      screenPos.y >= flowRect.top &&
      screenPos.y <= flowRect.bottom
    ) {
      return true;
    }
  }
  return false;
};
```


## frontend\app\shared\utils\utils.ts

```ts
// Utility functions for geometric intersection detection

// Type definitions for better type safety
type Point = [number, number];
type Rectangle = { x: number; y: number; width: number; height: number };

// Check if two line segments intersect
function lineSegmentsIntersect(
  p1: Point,
  p2: Point,
  p3: Point,
  p4: Point,
): boolean {
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  const [x3, y3] = p3;
  const [x4, y4] = p4;

  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(denom) < 1e-10) return false; // Lines are parallel

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

// Check if a point is inside a rectangle
function pointInRectangle(point: Point, rect: Rectangle): boolean {
  const [x, y] = point;
  return (
    x >= rect.x &&
    x <= rect.x + rect.width &&
    y >= rect.y &&
    y <= rect.y + rect.height
  );
}

// Get the four edges of a rectangle as line segments
function getRectangleEdges(rect: Rectangle): [Point, Point][] {
  const { x, y, width, height } = rect;
  return [
    [
      [x, y],
      [x + width, y],
    ], // top edge
    [
      [x + width, y],
      [x + width, y + height],
    ], // right edge
    [
      [x + width, y + height],
      [x, y + height],
    ], // bottom edge
    [
      [x, y + height],
      [x, y],
    ], // left edge
  ];
}

// Check if a polyline (series of connected line segments) intersects with a rectangle
export function polylineIntersectsRectangle(
  points: Point[],
  rect: Rectangle,
): boolean {
  if (points.length < 2) return false;

  // Early return if any point is inside the rectangle
  for (const point of points) {
    if (pointInRectangle(point, rect)) {
      return true;
    }
  }

  // Check if any line segment intersects with rectangle edges
  const rectEdges = getRectangleEdges(rect);

  for (let i = 0; i < points.length - 1; i++) {
    const lineStart = points[i];
    const lineEnd = points[i + 1];

    for (const [edgeStart, edgeEnd] of rectEdges) {
      if (lineSegmentsIntersect(lineStart, lineEnd, edgeStart, edgeEnd)) {
        return true;
      }
    }
  }

  return false;
}

// Calculate distance between two points
function distanceBetweenPoints(p1: Point, p2: Point): number {
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

// Calculate the closest point on a line segment to a given point
function closestPointOnSegment(
  point: Point,
  segmentStart: Point,
  segmentEnd: Point,
): Point {
  const [px, py] = point;
  const [x1, y1] = segmentStart;
  const [x2, y2] = segmentEnd;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) return segmentStart; // Segment is a point

  const t = Math.max(
    0,
    Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared),
  );
  return [x1 + t * dx, y1 + t * dy];
}

// Check if two paths intersect using a more efficient approach
export function pathsIntersect(
  path1: Point[],
  path2: Point[],
  threshold: number = 1,
): boolean {
  if (path1.length < 2 || path2.length < 2) return false;

  // First, do the more precise line segment intersection check
  for (let i = 0; i < path1.length - 1; i++) {
    for (let j = 0; j < path2.length - 1; j++) {
      if (
        lineSegmentsIntersect(path1[i], path1[i + 1], path2[j], path2[j + 1])
      ) {
        return true;
      }
    }
  }

  // If no exact intersection, check for proximity based on threshold
  if (threshold > 0) {
    for (let i = 0; i < path1.length - 1; i++) {
      const segment1Start = path1[i];
      const segment1End = path1[i + 1];

      for (let j = 0; j < path2.length - 1; j++) {
        const segment2Start = path2[j];
        const segment2End = path2[j + 1];

        // Check distance between segment endpoints and closest points
        const distances = [
          distanceBetweenPoints(
            segment1Start,
            closestPointOnSegment(segment1Start, segment2Start, segment2End),
          ),
          distanceBetweenPoints(
            segment1End,
            closestPointOnSegment(segment1End, segment2Start, segment2End),
          ),
          distanceBetweenPoints(
            segment2Start,
            closestPointOnSegment(segment2Start, segment1Start, segment1End),
          ),
          distanceBetweenPoints(
            segment2End,
            closestPointOnSegment(segment2End, segment1Start, segment1End),
          ),
        ];

        if (Math.min(...distances) <= threshold) {
          return true;
        }
      }
    }
  }

  return false;
}

// Simplified path sampling for cases where you need discrete points
export function samplePathPoints(
  points: Point[],
  maxDistance: number = 5,
): Point[] {
  if (points.length < 2) return [...points];

  const result: Point[] = [points[0]];

  for (let i = 1; i < points.length; i++) {
    const prev = result[result.length - 1];
    const current = points[i];
    const distance = distanceBetweenPoints(prev, current);

    if (distance > maxDistance) {
      // Add intermediate points
      const numSegments = Math.ceil(distance / maxDistance);
      for (let j = 1; j < numSegments; j++) {
        const t = j / numSegments;
        const interpolated: Point = [
          prev[0] + (current[0] - prev[0]) * t,
          prev[1] + (current[1] - prev[1]) * t,
        ];
        result.push(interpolated);
      }
    }

    result.push(current);
  }

  return result;
}
```


## frontend\app\store\slices\abstraction-slice.ts

```ts
import { StateCreator } from 'zustand';
import { nanoid } from 'nanoid/non-secure';
import { EntityAbstraction, AbstractState, AbstractEvent } from '@/app/features/abstractions/types';

export interface AbstractionSlice {
  abstractions: EntityAbstraction[];
  addAbstraction: (abstraction: Omit<EntityAbstraction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAbstraction: (id: string, updates: Partial<EntityAbstraction>) => void;
  removeAbstraction: (id: string) => void;
  duplicateAbstraction: (id: string) => void;
}

export const createAbstractionSlice: StateCreator<AbstractionSlice> = (set, get) => ({
  abstractions: [],

  addAbstraction: (abstraction) => {
    const now = Date.now();
    const newAbstraction: EntityAbstraction = {
      id: nanoid(),
      ...abstraction,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      abstractions: [...state.abstractions, newAbstraction],
    }));
  },

  updateAbstraction: (id, updates) => {
    set((state) => ({
      abstractions: state.abstractions.map((a) =>
        a.id === id ? { ...a, ...updates, updatedAt: Date.now() } : a
      ),
    }));
  },

  removeAbstraction: (id) => {
    set((state) => ({
      abstractions: state.abstractions.filter((a) => a.id !== id),
    }));
  },

  duplicateAbstraction: (id) => {
    const original = get().abstractions.find((a) => a.id === id);
    if (!original) return;
    const now = Date.now();
    const copy: EntityAbstraction = {
      ...original,
      id: nanoid(),
      name: `${original.name} (копия)`,
      createdAt: now,
      updatedAt: now,
      // глубокое копирование массивов
      states: original.states.map((s) => ({ ...s, id: nanoid() })),
      events: original.events.map((e) => ({
        ...e,
        id: nanoid(),
        effects: e.effects.map((eff) => ({ ...eff, id: nanoid() })),
        probabilisticEffects: e.effects?.filter((eff) => eff.probabilistic)
      })),
    };
    set((state) => ({
      abstractions: [...state.abstractions, copy],
    }));
  },
});
```


## frontend\app\store\slices\canvas-slice.ts

```ts
// app/store/slices/canvas-slice.ts
import { StateCreator } from "zustand";
import { XYPosition } from "@xyflow/react";
import { StructType } from "shared";

export type ScreenToFlowPosition = (clientPosition: XYPosition, options?: { snapToGrid: boolean }) => XYPosition;

export interface CanvasSlice {
  // Simulation canvas
  simulationScreenToFlowPosition: ScreenToFlowPosition | null;
  simulationAddNode: ((struct: StructType, position: XYPosition) => void) | null;
  // Template canvas
  templateScreenToFlowPosition: ScreenToFlowPosition | null;
  templateAddNode: ((struct: StructType, position: XYPosition) => void) | null;

  setSimulationScreenToFlowPosition: (fn: ScreenToFlowPosition | null) => void;
  setSimulationAddNode: (fn: ((struct: StructType, pos: XYPosition) => void) | null) => void;
  setTemplateScreenToFlowPosition: (fn: ScreenToFlowPosition | null) => void;
  setTemplateAddNode: (fn: ((struct: StructType, pos: XYPosition) => void) | null) => void;

  templateExpandTemplate: ((templateId: string, position: XYPosition) => void) | null;
  setTemplateExpandTemplate: (fn: ((templateId: string, pos: XYPosition) => void) | null) => void;
}

export const createCanvasSlice: StateCreator<CanvasSlice> = (set) => ({
  simulationScreenToFlowPosition: null,
  simulationAddNode: null,
  templateScreenToFlowPosition: null,
  templateAddNode: null,
  templateExpandTemplate: null,

  setSimulationScreenToFlowPosition: (fn) => set({ simulationScreenToFlowPosition: fn }),
  setSimulationAddNode: (fn) => set({ simulationAddNode: fn }),
  setTemplateScreenToFlowPosition: (fn) => set({ templateScreenToFlowPosition: fn }),
  setTemplateAddNode: (fn) => set({ templateAddNode: fn }),
  setTemplateExpandTemplate: (fn) => set({ templateExpandTemplate: fn }),
});
```


## frontend\app\store\slices\drag-slice.ts

```ts
import { StateCreator } from "zustand";

export interface DragItem {
  type: string;
  payload?: unknown;
}

export interface DragSlice {
  draggedItem: DragItem | null;

  startDragging: (item: DragItem) => void;
  stopDragging: () => void;
}

export const createDragSlice: StateCreator<
  DragSlice,
  [],
  [],
  DragSlice
> = (set) => ({
  draggedItem: null,

  startDragging: (item) =>
    set({
      draggedItem: item,
    }),

  stopDragging: () =>
    set({
      draggedItem: null,
    }),
});
```


## frontend\app\store\slices\edge-slice.ts

```ts
import { markerEnd } from "@/lib/utils";
import {
  Node,
  Edge,
  Connection,
  addEdge,
  OnEdgesChange,
  applyEdgeChanges,
  MarkerType,
} from "@xyflow/react";
import { StateCreator } from "zustand";

export interface EdgeSlice {
  nodes: Node[];
  edges: Edge[];
  setEdges: (payload: Edge[] | ((nodes: Edge[]) => Edge[])) => void;
  onConnect: (connection: Connection) => void;
  onEdgesChange: OnEdgesChange;
  addEdge: (edge: Edge) => void;
  removeEdgesById: (ids: string[]) => void;
}

export const createEdgeSlice: StateCreator<EdgeSlice> = (set, get) => ({
  nodes: [],
  edges: [],

  setEdges: (updater) =>
    set((state) => ({
      edges:
        typeof updater === "function"
          ? updater(state.edges)
          : updater,
    })),

  onEdgesChange: (changes) => 
    set( (state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    })),

  onConnect: (connection) => {
    const newEdge: Edge = {
      id: `${connection.source}-${connection.target}`, // consider using a more unique ID
      markerEnd: { ...markerEnd }, // копируем, чтобы случайно не мутировать оригинал
      source: connection.source,
      target: connection.target,
      type: "positionable-edge", // ← changed from 'erasable-edge'
      style: { stroke: "#000", strokeWidth: 2 },
      data: {
        type: "bezier", // default path style
        positionHandlers: [], // empty list for handlers
        toBeDeleted: false, // flag for erasable effect
        value: 1, // default value for the edge
      },
    };
    set({ edges: addEdge(newEdge, get().edges) });
  },

  addEdge: (edge: Edge) =>
    set((state) => ({
      edges: [...state.edges, edge],
    })),

  removeEdgesById: (ids: string[]) =>
    set((state) => ({
      edges: state.edges.filter((e) => !ids.includes(e.id)),
    })),
});
```


## frontend\app\store\slices\node-slice.ts

```ts
import { StateCreator } from "zustand";
import { StructType } from "shared";
import {
  Node,
  Edge,
  NodeChange,
  applyNodeChanges,
  XYPosition,
  addEdge,
} from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";
import { StateType } from "@shared-types/node-details-types";
import { Operator, Scope, ValueMode } from "shared";
import { NodeCreatorRegistry } from "../../features/nodes/factories/node-creator.registry";

export interface NodeSlice {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  addNode: (struct: StructType, position?: { x: number; y: number }) => void;
  addNodes: (payload: Node | Node[]) => void
  setNodes: (payload: Node[] | ((nodes: Node[]) => Node[])) => void;
  deleteNode: (id: string) => void;
  getNode: (id: string) => Node | undefined;
  getNodes: () => Node[];
  setNodeName: (id: string, name: string) => void;
  setNodeLabel: (id: string, count: number) => void;
  updateNodeData: (nodeId: string, newData: Record<string, unknown>) => void;
  createChildPool: (
    parentEntityId: string,
    entityName: string,
    expanded: boolean,
    stateData: StateType,
    position: XYPosition,
  ) => void;
  addEventSubgraph: (
    params: {
      eventName: string;
      operator: Operator;
      targetEntityId: string | null;      // для target scope – id целевой Entity
      targetStateId: string | null;       // id состояния в целевой Entity
      stateScope: Scope;
      valueMode: ValueMode;
      literalValue?: number;
      valueStateScope?: Scope;
      valueStateId?: string | null;
    },
    parentEntityId: string,               // id текущей Entity (где добавляется событие)
    basePosition: XYPosition              // позиция, относительно которой размещать узлы
  ) => void;
  updateNodePosition: (nodeId: string, position: XYPosition) => void;
  updateNodes: (
    updates: { id: string; position?: XYPosition; data?: Record<string, unknown> }[],
  ) => void;
  applyDeadlockHighlight: (deadlockedNodeIds: string[], deadlockedEdgeIds: string[]) => void;
  clearDeadlockHighlight: () => void;
  applyLouvainClustering: (clusterColors: Record<string, string>) => void;
  clearLouvainClustering: () => void;
  highlightVerificationPath: (nodeIds: string[], edgeIds: string[]) => void;
  clearVerificationHighlight: () => void;
}

export const createNodeSlice: StateCreator<NodeSlice> = (set, get, api) => ({
  nodes: [],
  edges: [],
  addNodes: (payload: Node | Node[]) => {
    console.log("🟢 GLOBAL addNodes called", payload);
    const newNodes = Array.isArray(payload) ? payload : [payload];
    set((state) => ({
      nodes: [...state.nodes, ...newNodes],
    }));
  },
  setNodes: (updater) =>{
    console.log("🔴 GLOBAL setNodes called", updater);
    set((state) => ({
      nodes: typeof updater === "function" ? updater(state.nodes) : updater,
    }))},

  onNodesChange: (changes) =>
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes)
    })),

  deleteNode: (id) => {
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
      edges: state.edges.filter(
        (edge) => edge.source !== id && edge.target !== id,
      ),
    }));
  },

  getNode: (id) => {
    return get().nodes.find((node) => node.id === id);
  },

  getNodes: () => get().nodes,

  updateNodeData: (nodeId, newData) => {
    console.log("🔍 updateNodeData called for", nodeId, "with", newData);
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        // Check if any value in newData is different from current data
        let hasChanges = false;
        for (const key in newData) {
          if (node.data[key] !== newData[key]) {
            hasChanges = true;
            break;
          }
        }
        if (!hasChanges) return node; // no changes, return same object
        return { ...node, data: { ...node.data, ...newData } };
      }),
    }));
  },

  setNodeLabel: (id, count) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, label: count } }
          : node,
      ),
    }));
  },

  setNodeName: (id, name) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, name: name } } : node,
      ),
    }));
  },

  addNode: (struct, position?) => {
    const id = nanoid();
    const pos = position ?? {
      x: (Math.random() * window.innerWidth) / 2,
      y: (Math.random() * window.innerHeight) / 2,
    };

    const registry = NodeCreatorRegistry.getInstance();
    const newNode = registry.createNode(struct, id, pos);

    set({ nodes: [...get().nodes, newNode] });
  },
  createChildPool: (entityId, entityName, expanded, state, position) => {
    const fullName = `${entityName}.${state.name}`;
    const newPool: Node = {
      id: nanoid(),
      type: "poolNode",
      position,
      parentId: entityId, // устанавливаем родителя
      extent: "parent", // ограничиваем движение внутри родителя
      data: {
        struct: StructType.Pool,
        label: "0",
        name: fullName,
        type: state.type,
        range: state.range,
        enumValues: state.enumValues,
        listType: state.listType,
        maxItems: state.maxItems ?? 5,
        initialValue: state.initialValue ?? 0,
        value: state.initialValue ?? 0,
        const: false,
        hidden: !expanded,
        parentEntityId: entityId,
        stateId: state.id,
      },
    };
    console.log("Creating child pool with id:", newPool.id);
    console.log("Creating child pool with data:", newPool.data);
    set((state) => ({
      nodes: [...state.nodes, newPool],
    }));
  },
  addEventSubgraph: (params, parentEntityId, basePosition) => {
    const {
      eventName,
      operator,
      targetEntityId,
      targetStateId,
      stateScope,
      valueMode,
      literalValue,
      valueStateScope,
      valueStateId,
    } = params;

    const { addNodes, addEdge, getNode, nodes } = get() as NodeSlice & { addEdge: (edge: Edge) => void };

    const sourceNodeId = nanoid();
    const sourceNode: Node = {
      id: sourceNodeId,
      type: 'sourceNode',
      position: { x: basePosition.x, y: basePosition.y },
      data: {
        struct: StructType.Source,
        name: eventName,
        label: '0',
        distributionType: 'deterministic',
        triggerEvent: '',
      },
    };

    // Определяем целевой узел (куда ведёт ребро)
    let targetNodeId: string | null = null;
    let targetNodeType: string | null = null;
    let targetNodeData: Record<string, unknown> | null = null;

    if (stateScope === 'self') {
      // Для self – создаём ReferenceNode на своё состояние (pool)
      targetNodeId = nanoid();
      targetNodeType = 'referenceNode';
      targetNodeData = {
        struct: StructType.Pool,
        targetNodeId: targetStateId,          // id состояния (PoolNode) внутри текущей Entity
        targetNodeName: `ref_${eventName}`,
        label: `→ ${eventName}`,
        name: `ref_${eventName}`,
      };
    } else if (stateScope === 'target' && targetEntityId && targetStateId) {
      // Сначала копируем целевую Entity, чтобы получить независимый экземпляр
      const targetEntity = get().getNode(targetEntityId);
      if (!targetEntity || targetEntity.type !== 'entityNode') return;

      // Создаём копию целевой Entity (глубокое копирование узлов и состояний)
      const copiedEntityId = nanoid();
      const copiedEntity: Node = {
        id: copiedEntityId,
        type: 'entityNode',
        position: { x: basePosition.x + 200, y: basePosition.y },
        data: {
          ...targetEntity.data,
          name: `${targetEntity.data.name}_copy_${eventName}`,
          states: (targetEntity.data.states as StateType[] | undefined)?.map((s) => ({
            ...s,
            id: nanoid(),
          })) || [],
          events: [],
          expanded: false,
        },
      };

      // Находим скопированное состояние, соответствующее targetStateId
      const originalState = (targetEntity.data.states as StateType[] | undefined)?.find((s) => s.id === targetStateId);
      const copiedStateId = (copiedEntity.data.states as StateType[] | undefined)?.find((s) => s.name === originalState?.name)?.id;
      if (!copiedStateId) return;

      // Создаём ReferenceNode на скопированное состояние
      targetNodeId = nanoid();
      targetNodeType = 'referenceNode';
      targetNodeData = {
        struct: StructType.Pool,
        targetNodeId: copiedStateId,
        targetNodeName: `ref_${eventName}`,
        label: `→ ${eventName}`,
        name: `ref_${eventName}`,
      };

      // Добавляем скопированную Entity на канвас
      addNodes(copiedEntity);
    }

    if (!targetNodeId || !targetNodeData) return;

    const targetNode: Node = {
      id: targetNodeId,
      type: targetNodeType!,
      position: { x: basePosition.x + 150, y: basePosition.y },
      data: targetNodeData,
    };

    // Создаём ребро между Source и целевым узлом
    const edgeId = nanoid();
    const edge = {
      id: edgeId,
      source: sourceNodeId,
      target: targetNodeId,
      type: 'positionable-edge',
      style: { stroke: operator === '+' ? '#000' : '#00f', strokeWidth: 2 },
      data: {
        edgeBlock: operator === '+' ? 'resource' : 'trigger',
        edgeSubtype: 'default',
        type: 'bezier',
        positionHandlers: [],
        toBeDeleted: false,
      },
    };

    // Если значение задано через литерал или состояние, то создаём Consumer и связываем его с целевым узлом
    let consumerNodeId: string | null = null;
    let consumerEdgeId: string | null = null;

    if (valueMode === 'literal' && literalValue !== undefined) {
      // Создаём Consumer
      consumerNodeId = nanoid();
      const consumerNode: Node = {
        id: consumerNodeId,
        type: 'consumerNode',
        position: { x: basePosition.x + 300, y: basePosition.y },
        data: {
          struct: StructType.Consumer,
          name: `${eventName}_consumer`,
          label: '0',
        },
      };
      addNodes(consumerNode);

      // Ребро от целевого узла к Consumer (ресурсное) с объемом literalValue
      consumerEdgeId = nanoid();
      const consumerEdge = {
        id: consumerEdgeId,
        source: targetNodeId,
        target: consumerNodeId,
        type: 'positionable-edge',
        style: { stroke: '#000', strokeWidth: 2 },
        data: {
          edgeBlock: 'resource',
          edgeSubtype: 'default',
          type: 'bezier',
          positionHandlers: [],
          toBeDeleted: false,
          value: literalValue,
        },
      };
      addEdge(consumerEdge);
    } else if (valueMode === 'state' && valueStateId) {
      // Значение берётся из состояния другой сущности – создаём модификатор
      // Сначала определяем, нужно ли создавать ReferenceNode для источника значения
      let valueSourceNodeId: string;
      if (valueStateScope === 'self') {
        // Источник – состояние текущей Entity (уже существует)
        valueSourceNodeId = valueStateId;
      } else if (valueStateScope === 'target' && targetEntityId) {
        // Источник – состояние скопированной целевой Entity (нужно создать ReferenceNode)
        const targetEntityCopy = get().nodes.find(n => n.type === 'entityNode' && (n.data.name as string).includes(`_copy_${eventName}`));
        const copiedStateId = (targetEntityCopy?.data.states as StateType[] | undefined)?.find((s) => s.id === valueStateId)?.id;
        if (!copiedStateId) return;

        const valueRefNodeId = nanoid();
        const valueRefNode: Node = {
          id: valueRefNodeId,
          type: 'referenceNode',
          position: { x: basePosition.x + 300, y: basePosition.y + 80 },
          data: {
            struct: StructType.Pool,
            targetNodeId: copiedStateId,
            targetNodeName: `value_ref_${eventName}`,
            label: `val_${eventName}`,
            name: `val_${eventName}`,
          },
        };
        addNodes(valueRefNode);
        valueSourceNodeId = valueRefNodeId;
      } else {
        return;
      }

      // Создаём Consumer
      consumerNodeId = nanoid();
      const consumerNode: Node = {
        id: consumerNodeId,
        type: 'consumerNode',
        position: { x: basePosition.x + 300, y: basePosition.y },
        data: {
          struct: StructType.Consumer,
          name: `${eventName}_consumer`,
          label: '0',
        },
      };
      addNodes(consumerNode);

      // Создаём модификатор от источника значения к Consumer
      const modifierEdgeId = nanoid();
      const modifierEdge = {
        id: modifierEdgeId,
        source: valueSourceNodeId,
        target: consumerNodeId,
        type: 'positionable-edge',
        style: { stroke: '#f97316', strokeWidth: 2 },
        data: {
          edgeBlock: 'resource',
          edgeSubtype: 'modifier',
          type: 'bezier',
          positionHandlers: [],
          toBeDeleted: false,
        },
      };
      addEdge(modifierEdge);

      // Ребро от целевого узла события к Consumer (ресурсное) с начальным объемом 1
      consumerEdgeId = nanoid();
      const consumerEdge = {
        id: consumerEdgeId,
        source: targetNodeId,
        target: consumerNodeId,
        type: 'positionable-edge',
        style: { stroke: '#000', strokeWidth: 2 },
        data: {
          edgeBlock: 'resource',
          edgeSubtype: 'default',
          type: 'bezier',
          positionHandlers: [],
          toBeDeleted: false,
          value: 1,
        },
      };
      addEdge(consumerEdge);
    }

    // Добавляем Source, целевой узел и основное ребро
    addNodes([sourceNode, targetNode]);
    addEdge(edge);
  },

  updateNodePosition: (nodeId, position) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId ? { ...node, position } : node,
      ),
    }));
  },

  updateNodes: (updates) => {
    set((state) => ({
      nodes: state.nodes.map((node) => {
        const update = updates.find((u) => u.id === node.id);
        if (update) {
          return {
            ...node,
            ...(update.position !== undefined && { position: update.position }),
            ...(update.data !== undefined && {
              data: { ...node.data, ...update.data },
            }),
          };
        }
        return node;
      }),
    }));
  },

  applyDeadlockHighlight: (deadlockedNodeIds: string[], deadlockedEdgeIds: string[]) => {
    const nodeSet = new Set(deadlockedNodeIds);
    const edgeSet = new Set(deadlockedEdgeIds);
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          deadlocked: nodeSet.has(node.id),
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          deadlocked: edgeSet.has(edge.id),
        },
      })),
    }));
  },

  clearDeadlockHighlight: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          deadlocked: false,
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          deadlocked: false,
        },
      })),
    }));
  },

  applyLouvainClustering: (clusterColors: Record<string, string>) => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          clusterColor: clusterColors[node.id] || null,
        },
      })),
    }));
  },

  clearLouvainClustering: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          clusterColor: null,
        },
      })),
    }));
  },

  highlightVerificationPath: (nodeIds, edgeIds) => {
    const nodeSet = new Set(nodeIds);
    const edgeSet = new Set(edgeIds);
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          highlighted: nodeSet.has(node.id),
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          highlighted: edgeSet.has(edge.id),
        },
      })),
    }));
  },

  clearVerificationHighlight: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          highlighted: false,
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          highlighted: false,
        },
      })),
    }));
  },
});
```


## frontend\app\store\slices\template-slice.ts

```ts
import { StateCreator } from "zustand";
import { XYPosition } from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";
import {
  TemplateDefinition,
  TemplatePreview,
} from "@/app/features/templates/model/template.types";
import { StructType } from "shared";

const DEMO_TEMPLATE: TemplateDefinition = {
  id: "demo_counter",
  name: "Counter",
  description: "A simple counter that increments from a source into a pool",
  category: "Basic",
  nodeType: "entity",
  icon: "Plus",
  nodes: [
    {
      id: "src1",
      type: "sourceNode",
      struct: StructType.Source,
      position: { x: 50, y: 100 },
      data: { generationRate: 1, distributionType: "deterministic", name: "Generator" },
    },
    {
      id: "pool1",
      type: "poolNode",
      struct: StructType.Pool,
      position: { x: 250, y: 100 },
      data: { type: "int", range: [0, 100], initialValue: 0, value: 0, name: "Counter" },
    },
  ],
  edges: [
    {
      id: "e1",
      source: "src1",
      target: "pool1",
      data: { edgeBlock: "resource", edgeSubtype: "default" },
    },
  ],
  inputPorts: [],
  outputPorts: [],
  parameters: [
    {
      key: "generationRate",
      label: "Generation Rate",
      type: "number",
      defaultValue: 1,
      nodeDataPath: "src1.generationRate",
    },
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export type TemplateTab = "simulation" | "templates";

export interface TemplateSlice {
  templates: TemplateDefinition[];
  selectedTab: TemplateTab;
  editingTemplateId: string | null;

  setSelectedTab: (tab: TemplateTab) => void;

  addTemplate: (template: TemplateDefinition) => void;
  updateTemplate: (id: string, updates: Partial<TemplateDefinition>) => void;
  removeTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => void;

  openTemplateEditor: (templateId?: string | null) => void;
  closeTemplateEditor: () => void;

  getTemplatePreviews: () => TemplatePreview[];
}

export const createTemplateSlice: StateCreator<TemplateSlice> = (set, get) => ({
  templates: [DEMO_TEMPLATE],
  selectedTab: "simulation",
  editingTemplateId: null,

  setSelectedTab: (tab) => set({ selectedTab: tab }),

  addTemplate: (template) =>
    set((state) => ({
      templates: [...state.templates, template],
    })),

  updateTemplate: (id, updates) =>
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              id,
              createdAt: updates.createdAt ?? t.createdAt,
              updatedAt: Date.now(),
            }
          : t,
      ),
    })),

  removeTemplate: (id) =>
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    })),

  duplicateTemplate: (id) => {
    const original = get().templates.find((t) => t.id === id);
    if (!original) return;

    const now = Date.now();
    const copy: TemplateDefinition = {
      ...original,
      id: `template_${now}_${nanoid(6)}`,
      name: `${original.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
      nodes: original.nodes.map((n) => ({ ...n, data: { ...n.data } })),
      edges: original.edges.map((e) => ({ ...e, data: e.data ? { ...e.data } : undefined })),
    };

    set((state) => ({
      templates: [...state.templates, copy],
    }));
  },

  openTemplateEditor: (templateId = null) =>
    set({
      selectedTab: "templates",
      editingTemplateId: templateId,
    }),

  closeTemplateEditor: () =>
    set({
      selectedTab: "simulation",
      editingTemplateId: null,
    }),

  getTemplatePreviews: () => {
    const templates = get().templates;
    return templates.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      category: t.category,
      icon: t.icon,
      createdAt: t.createdAt,
    }));
  },
});
```


## frontend\app\store\store.ts

```ts
// store/index.ts
import { create } from "zustand";
import { createNodeSlice, NodeSlice } from "./slices/node-slice";
import { createEdgeSlice, EdgeSlice } from "./slices/edge-slice";
import { createTemplateSlice, TemplateSlice } from "./slices/template-slice";
import { createDragSlice, DragSlice } from "./slices/drag-slice";
import { CanvasSlice, createCanvasSlice } from "./slices/canvas-slice";
import { AbstractionSlice, createAbstractionSlice } from "./slices/abstraction-slice";

export type StoreState =
  NodeSlice &
  EdgeSlice &
  TemplateSlice &
  DragSlice &
  CanvasSlice &
  AbstractionSlice;

export const useStore = create<StoreState>((...args) => ({
  ...createNodeSlice(...args),
  ...createEdgeSlice(...args),
  ...createTemplateSlice(...args),
  ...createDragSlice(...args),
  ...createCanvasSlice(...args),
  ...createAbstractionSlice(...args),
}));
```


## frontend\app\globals.css

```css
@import url("./xy-theme.css");
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));
@tailwind utilities;

@layer preflight {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;

    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;

    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;

    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;

    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;

    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;

    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;

    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;

    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;

    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;

    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;

    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;

    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;

    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;

    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;

    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;

    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;

    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-geist-mono);
  --font-heading: var(--font-sans);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
}

html,
body {
  margin: 0;
  font-family: sans-serif;
  box-sizing: border-box;
}

#app {
  width: 100vw;
  height: 100vh;
}

.tool-overlay {
  pointer-events: auto;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 4;
  height: 100%;
  width: 100%;
  transform-origin: top left;
  cursor: crosshair;
  touch-action: none;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
.animate-pulse {
  animation: pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes blink {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(0.95);
  }
}
.animate-blink {
  animation: blink 0.25s ease-in-out 2;
}

:root {
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.488 0.243 264.376);
  --primary-foreground: oklch(0.97 0.014 254.604);
  --secondary: oklch(0.967 0.001 286.375);
  --secondary-foreground: oklch(0.21 0.006 285.885);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.488 0.243 264.376);
  --accent-foreground: oklch(0.97 0.014 254.604);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.809 0.105 251.813);
  --chart-2: oklch(0.623 0.214 259.815);
  --chart-3: oklch(0.546 0.245 262.881);
  --chart-4: oklch(0.488 0.243 264.376);
  --chart-5: oklch(0.424 0.199 265.638);
  --radius: 0.625rem;
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.546 0.245 262.881);
  --sidebar-primary-foreground: oklch(0.97 0.014 254.604);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.424 0.199 265.638);
  --primary-foreground: oklch(0.97 0.014 254.604);
  --secondary: oklch(0.274 0.006 286.033);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.424 0.199 265.638);
  --accent-foreground: oklch(0.97 0.014 254.604);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
  --chart-1: oklch(0.809 0.105 251.813);
  --chart-2: oklch(0.623 0.214 259.815);
  --chart-3: oklch(0.546 0.245 262.881);
  --chart-4: oklch(0.488 0.243 264.376);
  --chart-5: oklch(0.424 0.199 265.638);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.623 0.214 259.815);
  --sidebar-primary-foreground: oklch(0.97 0.014 254.604);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.556 0 0);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-scale-in {
  animation: scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
```


## frontend\app\layout.tsx

```tsx
// app/layout.tsx
"use client";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ReactFlowProvider } from "@xyflow/react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="font-sans"
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body suppressHydrationWarning>
        {/* ReactFlowProvider must wrap everything that uses useReactFlow */}
        <ReactFlowProvider>
          <div id="app">
            <div className="max-w-full mx-auto h-full">
              <div className="h-full">{children}</div>
            </div>
          </div>
        </ReactFlowProvider>
      </body>
    </html>
  );
}
```


## frontend\app\page.tsx

```tsx
"use client"
import Image from "next/image";
import FlowWrapper from "./features/canvas/flow";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Panel, Position } from "@xyflow/react";
import { Toolbar } from "./features/canvas/components/toolbar";
import { useEffect } from "react";
import { useStore } from "./store/store";

export default function Home() {
  // const {
  //     selectedTab,
  //     simulationScreenToFlowPosition,
  //     simulationAddNode,
  //     templateScreenToFlowPosition,
  //     templateAddNode,
  //   } = useStore();
  // useEffect(() => {
  //   console.log(selectedTab);
  //   console.log(simulationScreenToFlowPosition);
  //   console.log(simulationAddNode);
  //   console.log(templateScreenToFlowPosition);
  //   console.log(templateAddNode);
  // })
  return (
    <main className="h-full w-full relative bg-neutral-100 touch-none">
      <FlowWrapper />
    </main>
  );
}
```


## frontend\app\xy-theme.css

```css
/* xyflow theme files. Delete these to start from our base */

.react-flow {
  --xy-background-color: #f7f9fb;
  /* Custom Variables */
  --xy-theme-selected: #f57dbd;
  --xy-theme-hover: #c5c5c5;
  --xy-theme-edge-hover: black;
  --xy-theme-color-focus: #e8e8e8;

  /* Built-in Variables see https://reactflow.dev/learn/customization/theming */
  --xy-node-border-default: 1px solid #ededed;

  --xy-node-boxshadow-default:
    0px 3.54px 4.55px 0px #00000005, 0px 3.54px 4.55px 0px #0000000d,
    0px 0.51px 1.01px 0px #0000001a;

  --xy-node-border-radius-default: 8px;

  --xy-handle-background-color-default: #ffffff;
  --xy-handle-border-color-default: #aaaaaa;

  --xy-edge-label-color-default: #505050;
}

.react-flow.dark {
  --xy-node-boxshadow-default:
    0px 3.54px 4.55px 0px rgba(255, 255, 255, 0.05),
    /* light shadow */ 0px 3.54px 4.55px 0px rgba(255, 255, 255, 0.13),
    /* medium shadow */ 0px 0.51px 1.01px 0px rgba(255, 255, 255, 0.2); /* smallest shadow */
  --xy-theme-color-focus: #535353;
}

/* Customizing Default Theming */

.react-flow__node {
  box-shadow: var(--xy-node-boxshadow-default);
  border-radius: var(--xy-node-border-radius-default);
  background-color: transparent;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 0;
  font-size: 12px;
  flex-direction: column;
  border: none;
  color: var(--xy-node-color, var(--xy-node-color-default));
}

.react-flow__node.selectable:focus {
  box-shadow: 0px 0px 0px 4px var(--xy-theme-color-focus);
  border-color: #d9d9d9;
}

.react-flow__node.selectable:focus:active {
  box-shadow: var(--xy-node-boxshadow-default);
}

.react-flow__node.selectable:hover,
.react-flow__node.draggable:hover {
  border-color: var(--xy-theme-hover);
}

.react-flow__node.selectable.selected {
  border-color: var(--xy-theme-selected);
  box-shadow: var(--xy-node-boxshadow-default);
}

.react-flow__node-group {
  background-color: rgba(207, 182, 255, 0.4);
  border-color: #9e86ed;
}

.react-flow__edge.selectable:hover .react-flow__edge-path,
.react-flow__edge.selectable.selected .react-flow__edge-path {
  stroke: var(--xy-theme-edge-hover);
}

.react-flow__handle {
  background-color: var(--xy-handle-background-color-default);
}

.react-flow__handle.connectionindicator:hover {
  pointer-events: all;
  border-color: var(--xy-theme-edge-hover);
  background-color: white;
}

.react-flow__handle.connectionindicator:focus,
.react-flow__handle.connectingfrom,
.react-flow__handle.connectingto {
  border-color: var(--xy-theme-edge-hover);
}

.react-flow__node-resizer {
  border-radius: 0;
  border: none;
}

.react-flow__resize-control.handle {
  background-color: #ffffff;
  border-color: #9e86ed;
  border-radius: 0;
  width: 5px;
  height: 5px;
}

/* 
  Custom Example CSS  - This CSS is to improve the example experience.
  You can remove it if you want to use the default styles.

  New Theme Classes:
    .xy-theme__button   - Styles for buttons.
    .xy-theme__input    - Styles for text inputs.
    .xy-theme__checkbox - Styles for checkboxes.
    .xy-theme__select   - Styles for dropdown selects.
    .xy-theme__label    - Styles for labels.
  
  Use these classes to apply consistent theming across your components.
*/

:root {
  --color-primary: #ff0073;
  --color-background: #fefefe;
  --color-hover-bg: #f6f6f6;
  --color-disabled: #76797e;
}

.xy-theme__button-group {
  display: flex;
  align-items: center;

  .xy-theme__button:first-child {
    border-radius: 100px 0 0 100px;
  }

  .xy-theme__button:last-child {
    border-radius: 0 100px 100px 0;
    margin: 0;
  }
}

/* Custom Button Styling */
.xy-theme__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 2.5rem;
  padding: 0 1rem;
  border: 1px solid var(--color-primary);
  background-color: var(--color-background);
  color: var(--color-primary);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
  box-shadow: var(--xy-node-boxshadow-default);
  cursor: pointer;
}

.xy-theme__button.active {
  background-color: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.xy-theme__button.active:hover,
.xy-theme__button.active:active {
  background-color: var(--color-primary);
  opacity: 0.9;
}

.xy-theme__button:hover {
  background-color: var(--xy-controls-button-background-color-hover-default);
}

.xy-theme__button:active {
  background-color: var(--color-hover-bg);
}

.xy-theme__button:disabled {
  color: var(--color-disabled);
  opacity: 0.8;
  cursor: not-allowed;
  border: 1px solid var(--color-disabled);
}

.xy-theme__button > span {
  margin-right: 0.2rem;
}

/* Add gap between adjacent buttons */
.xy-theme__button + .xy-theme__button {
  margin-left: 0rem;
}

/* Example Input Styling */
.xy-theme__input {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-primary);
  border-radius: 7px;
  background-color: var(--color-background);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
  font-size: 1rem;
  color: inherit;
}

.xy-theme__input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(255, 0, 115, 0.3);
}

/* Specific Checkbox Styling */
.xy-theme__checkbox {
  appearance: none;
  -webkit-appearance: none;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 7px;
  border: 2px solid var(--color-primary);
  background-color: var(--color-background);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
  cursor: pointer;
  display: inline-block;
  vertical-align: middle;
  margin-right: 0.5rem;
}

.xy-theme__checkbox:checked {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
}

.xy-theme__checkbox:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(255, 0, 115, 0.3);
}

/* Dropdown Styling */
.xy-theme__select {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-primary);
  border-radius: 50px;
  background-color: var(--color-background);
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;
  font-size: 1rem;
  color: inherit;
  margin-right: 0.5rem;
  box-shadow: var(--xy-node-boxshadow-default);
}

.xy-theme__select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(255, 0, 115, 0.3);
}

.xy-theme__label {
  margin-top: 10px;
  margin-bottom: 3px;
  display: inline-block;
}
```


## frontend\components\ui\accordion.tsx

```tsx
"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"

function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("not-last:border-b", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-center justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring disabled:pointer-events-none disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon data-slot="accordion-trigger-icon" className="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden" />
        <ChevronUpIcon data-slot="accordion-trigger-icon" className="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-sm data-open:animate-accordion-down data-closed:animate-accordion-up"
      {...props}
    >
      <div
        className={cn(
          "h-(--radix-accordion-content-height) pt-0 pb-2.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
```


## frontend\components\ui\badge.tsx

```tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
```


## frontend\components\ui\button-group.tsx

```tsx
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

const buttonGroupVariants = cva(
  "group/button-group flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-lg [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-lg!",
        vertical:
          "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-lg!",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      className={cn(
        "flex items-center gap-2 rounded-lg border bg-muted px-2.5 text-sm font-medium [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-input data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
```


## frontend\components\ui\button.tsx

```tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
```


## frontend\components\ui\card.tsx

```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col gap-4 overflow-hidden rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10 has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-4 group-data-[size=sm]/card:px-3", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-4 group-data-[size=sm]/card:p-3",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
```


## frontend\components\ui\collapsible.tsx

```tsx
"use client"

import { Collapsible as CollapsiblePrimitive } from "radix-ui"

function Collapsible({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

function CollapsibleContent({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
```


## frontend\components\ui\dialog.tsx

```tsx
"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button
              variant="ghost"
              className="absolute top-2 right-2"
              size="icon-sm"
            >
              <XIcon
              />
              <span className="sr-only">Close</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
```


## frontend\components\ui\input.tsx

```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
```


## frontend\components\ui\label.tsx

```tsx
"use client"

import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
```


## frontend\components\ui\right-sidebar-provider.tsx

```tsx
"use client";

import * as React from "react";
import { SidebarProvider } from "./sidebar";

type RightSidebarContextType = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

const RightSidebarContext =
  React.createContext<RightSidebarContextType | null>(null);

export function RightSidebarProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(true);

  const toggle = React.useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  return (
    <RightSidebarContext.Provider
      value={{
        open,
        setOpen,
        toggle,
      }}
    >
      {children}
    </RightSidebarContext.Provider>
  );
}

export function useRightSidebar() {
  const context = React.useContext(RightSidebarContext);

  if (!context) {
    throw new Error(
      "useRightSidebar must be used inside RightSidebarProvider",
    );
  }

  return context;
}
```


## frontend\components\ui\right-sidebar.tsx

```tsx
"use client";

import { useRightSidebar } from "./right-sidebar-provider";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { PanelRightOpen, PanelRightClose } from "lucide-react";

interface RightSidebarProps {
  children: React.ReactNode;
  className?: string;
}

export function RightSidebar({ children, className }: RightSidebarProps) {
  const { open, toggle } = useRightSidebar();

  return (
    <>
      {/* Кнопка-триггер (закреплена справа) */}
      <Button
        variant="outline"
        size="icon"
        onClick={toggle}
        className={cn(
          "fixed right-4 top-20 z-20 transition-all duration-300",
          open && "right-[calc(24rem+1rem)]" // отодвигаем, когда сайдбар открыт
        )}
      >
        {open ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
      </Button>

      {/* Сам сайдбар */}
      <div
        className={cn(
          "fixed right-0 top-0 h-full w-96 border-l bg-background shadow-lg transition-transform duration-300 z-10",
          open ? "translate-x-0" : "translate-x-full",
          className
        )}
      >
        {children}
      </div>
    </>
  );
}
```


## frontend\components\ui\scroll-area.tsx

```tsx
"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function ScrollArea({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root>) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-2.5 data-vertical:border-l data-vertical:border-l-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-border"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
```


## frontend\components\ui\select.tsx

```tsx
"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react"

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "item-aligned",
  align = "center",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-align-trigger={position === "item-aligned"}
        className={cn("relative z-50 max-h-(--radix-select-content-available-height) min-w-36 origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", position ==="popper"&&"data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1", className )}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          data-position={position}
          className={cn(
            "data-[position=popper]:h-(--radix-select-trigger-height) data-[position=popper]:w-full data-[position=popper]:min-w-(--radix-select-trigger-width)",
            position === "popper" && ""
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="pointer-events-none" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon
      />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon
      />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
```


## frontend\components\ui\separator.tsx

```tsx
"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
```


## frontend\components\ui\sheet.tsx

```tsx
"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-[side=bottom]:data-open:slide-in-from-bottom-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=right]:data-closed:slide-out-to-right-10 data-[side=top]:data-closed:slide-out-to-top-10",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close data-slot="sheet-close" asChild>
            <Button
              variant="ghost"
              className="absolute top-3 right-3"
              size="icon-sm"
            >
              <XIcon
              />
              <span className="sr-only">Close</span>
            </Button>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
```


## frontend\components\ui\sidebar.tsx

```tsx
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { PanelLeftIcon } from "lucide-react"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }

      // This sets the cookie to keep the sidebar state.
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [setOpenProp, open]
  )

  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  // Adds a keyboard shortcut to toggle the sidebar.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        style={
          {
            "--sidebar-width": SIDEBAR_WIDTH,
            "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={cn(
          "group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  dir,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          "flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
        <SheetContent
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className="w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden"
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
          side={side}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Displays the mobile sidebar.</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="group peer hidden text-sidebar-foreground md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        className={cn(
          "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex",
          // Adjust the padding for floating and inset variants.
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      className={cn(className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] hover:after:bg-sidebar-border sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("h-8 w-full bg-background shadow-none", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-2 w-auto bg-sidebar-border", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "no-scrollbar flex min-h-0 flex-1 flex-col gap-0 overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium text-sidebar-foreground/70 ring-sidebar-ring outline-hidden transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn(
        "absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-0", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm ring-sidebar-ring outline-hidden transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate",
  {
    variants: {
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline:
          "bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]",
      },
      size: {
        default: "h-8 text-sm",
        sm: "h-7 text-xs",
        lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot.Root : "button"
  const { isMobile, state } = useSidebar()

  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      className={cn(sidebarMenuButtonVariants({ variant, size }), className)}
      {...props}
    />
  )

  if (!tooltip) {
    return button
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent
        side="right"
        align="center"
        hidden={state !== "collapsed" || isMobile}
        {...tooltip}
      />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  showOnHover?: boolean
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      className={cn(
        "absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0",
        showOnHover &&
          "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium text-sidebar-foreground tabular-nums select-none group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 peer-data-active/menu-button:text-sidebar-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  // Random width between 50 to 90%.
  const [width] = React.useState(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`
  })

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-md px-2", className)}
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="size-4 rounded-md"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={
          {
            "--skeleton-width": width,
          } as React.CSSProperties
        }
      />
    </div>
  )
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-sidebar-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
  size?: "sm" | "md"
  isActive?: boolean
}) {
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      className={cn(
        "flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground ring-sidebar-ring outline-hidden group-data-[collapsible=icon]:hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[size=md]:text-sm data-[size=sm]:text-xs data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
```


## frontend\components\ui\skeleton.tsx

```tsx
import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
```


## frontend\components\ui\switch.tsx

```tsx
"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 shadow-sm",
        size === "sm" ? "h-3.5 w-6" : "h-[18.4px] w-[32px]",
        "data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-200 dark:data-[state=checked]:bg-blue-500 dark:data-[state=unchecked]:bg-slate-700",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block rounded-full bg-white shadow ring-0 transition-transform",
          size === "sm" ? "h-2.5 w-2.5 data-[state=checked]:translate-x-2.5 data-[state=unchecked]:translate-x-0" : "h-3.5 w-3.5 data-[state=checked]:translate-x-3.5 data-[state=unchecked]:translate-x-0 ml-[2px]"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
```


## frontend\components\ui\tabs.tsx

```tsx
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
```


## frontend\components\ui\textarea.tsx

```tsx
import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
```


## frontend\components\ui\toggle.tsx

```tsx
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted data-[state=on]:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent hover:bg-muted",
      },
      size: {
        default:
          "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
```


## frontend\components\ui\tooltip.tsx

```tsx
"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 inline-flex w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
```


## frontend\hooks\use-mobile.ts

```ts
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
```


## frontend\lib\schema-form\schemas\basics\basic-fields.ts

```ts
import { LeafField } from "../../types";

export const nameField = (label: string): LeafField => ({
  key: "name",
  label: label,
  type: "text",
  defaultValue: "",
});

export const checkboxField = (key: string, label: string): LeafField => ({
  key: key,
  label: label,
  type: "checkbox",
  defaultValue: false,
});

export const numberField = (
  key: string,
  label: string,
  conditional?: (data: Record<string, unknown>) => boolean,
  defaultValue?: number,
  step?: number,
): LeafField => ({
  key: key,
  label: label,
  type: "number",
  conditional: conditional,
  defaultValue: defaultValue ?? 0,
  props: { step: step ?? 1 },
});

// // Сигнатуры перегрузки (только объявления типов)
// export function selectField(key: string, label: string): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean, defaultValue: string): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean, defaultValue: string, options: { value: string; label: string }[]): LeafField;
// export function selectField(key: string, label: string, conditional: (data: any) => boolean, defaultValue: string, options: { value: string; label: string }[], placeholder: string): LeafField;

// Реализация (одна, должна покрывать все сигнатуры)
export function selectField(
  key: string,
  label: string,
  config?: {
    conditional?: (data: Record<string, unknown>) => boolean;
    defaultValue?: string;
    options?: { value: string; label: string }[];
    placeholder?: string;
  },
): LeafField {
  const { conditional, defaultValue, options, placeholder } = config || {};
  return {
    key: key,
    label: label,
    type: "select",
    conditional: conditional,
    defaultValue: defaultValue ?? "__self__",
    props: {
      options: options ?? [],
      placeholder: placeholder ?? "Self",
    },
  };
}
```


## frontend\lib\schema-form\schemas\spec\entity-schema.ts

```ts
import { AbstractStateType } from "shared";
import { fullWidth } from "../../layout-helpers";
import { AnyField, LeafField, NodeFormSchema } from "../../types";
import {
  checkboxField,
  nameField,
  numberField,
  selectField,
} from "../basics/basic-fields";

import { GenerateEventGraphButton } from "@/app/features/node-details/components/generate-event-graph-button";

export const entitySchema: NodeFormSchema = {
  nodeType: "entity",
  fields: [
    fullWidth(nameField("Entity name")),
    {
      type: "array-subform",
      key: "states",
      label: "States",
      addLabel: "Add State",
      itemLabel: (item) => (item.name as string) || "New State",
      itemSchema: {
        fields: [
          fullWidth(nameField("State name")),
          {
            key: "type",
            label: "Type",
            type: "select",
            defaultValue: AbstractStateType.Int,
            props: {
              options: [
                {
                  value: AbstractStateType.Int,
                  label: "Integer",
                },
                {
                  value: AbstractStateType.Enum,
                  label: "Enumeration",
                },
                {
                  value: AbstractStateType.List,
                  label: "List",
                },
              ],
            },
          },
          {
            key: "range.0",
            label: "Min",
            type: "number",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.Int,
            defaultValue: 0,
          },
          {
            key: "range.1",
            label: "Max",
            type: "number",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.Int,
            defaultValue: 100,
          },
          {
            key: "enumValues",
            label: "Enum Values",
            type: "enum-editor",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.Enum,
            defaultValue: [],
          }, // listType будет динамически дополнен опциями
          {
            key: "listType",
            label: "Entity Type",
            type: "select",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.List,
            defaultValue: "",
            props: {
              options: [],
              placeholder: "Select entity",
            },
          },
          {
            key: "maxItems",
            label: "Max Items",
            type: "number",
            conditional: (d: Record<string, unknown>) => d.type === AbstractStateType.List,
            defaultValue: 5,
          },
        ],
      },
      onAdd: (newItem, context) => {
        const ctx = context as {
          createChildPool?: (
            nodeId: string,
            entityName: string | undefined,
            expanded: boolean | undefined,
            stateData: Record<string, unknown>,
            position: { x: number; y: number }
          ) => void;
          nodeId?: string;
          entityName?: string;
          expanded?: boolean;
          statesLength?: number;
        } | undefined;
        if (!ctx) return;
        const { createChildPool, nodeId, entityName, expanded } = ctx;
        if (createChildPool && nodeId) {
          const stateData = {
            ...newItem,
            id: (newItem.id as string) || crypto.randomUUID(),
          };
          const totalCount = (ctx.statesLength || 0) + 1;
          const cols = Math.ceil(Math.sqrt(totalCount));
          const step = 80;
          const index = totalCount - 1;
          const row = Math.floor(index / cols);
          const col = index % cols;
          createChildPool(nodeId, entityName, expanded, stateData, {
            x: col * step,
            y: row * step,
          });
        }
      },
      onRemove: (removedItem, index, context) => {
        const ctx = context as {
          deleteNode?: (nodeId: string) => void;
          getNodes?: () => Array<{ id: string; type?: string; data?: Record<string, unknown> }>;
          nodeId?: string;
        } | undefined;
        if (!ctx) return;
        const { deleteNode, getNodes, nodeId } = ctx;
        if (deleteNode && getNodes && nodeId) {
          const allNodes = getNodes();
          const nodeToDelete = allNodes.find(
            (n) =>
              n.type === "poolNode" &&
              n.data?.parentEntityId === nodeId &&
              n.data?.stateId === removedItem.id,
          );
          if (nodeToDelete) deleteNode(nodeToDelete.id);
        }
      },
    },
    {
      type: "array-subform",
      key: "events",
      label: "Events",
      addLabel: "Add Event",
      itemLabel: (item) => (item.name as string) || "New Event",
      itemSchema: {
        fields: 
        [
          fullWidth(nameField("Event name")),
          fullWidth(selectField("targetEntityId", "Target Entity", {
            options: [],  // будут заполнены динамически
            placeholder: "Select target entity",
          })),
          // ✨ Условие – одним блоком
          fullWidth({
            type: 'event-condition-group',
            key: 'dummy-condition', // ключ не используется, данные берутся из родительского объекта
            label: 'Condition',
            defaultValue: {},
          }),
          // ✨ Эффект – одним блоком
          fullWidth({
            type: 'event-effect-group',
            key: 'dummy-effect',
            label: 'Effect',
            defaultValue: {},
          }),
          /** * PROBABILITIES */
          fullWidth({
            key: "probabilisticEffects",
            label: "Probabilistic Effects",
            type: "probabilistic-effects",
            defaultValue: [],
          }),
            {
              type: "generate-event-graph",
              key: "generateGraphButton",
              label: "",
            },
        ],
      },
    },
  ],
};
```


## frontend\lib\schema-form\schemas\spec\event-schema.ts

```ts
import { fullWidth } from "../../layout-helpers";
import { NodeFormSchema } from "../../types";
import { nameField, selectField } from "../basics/basic-fields";

export const eventSchema: NodeFormSchema = {
  nodeType: "event",

  fields: [
    {
      type: "tabs",

      tabs: [
        {
          value: "main",
          label: "Main",

          fields: [
            nameField("Event name"),
            fullWidth(selectField("targetEntityId", "Target Entity", {
    options: [],  // будут заполнены динамически
    placeholder: "Select target entity",
  })),

            fullWidth({
              type: 'event-condition-group',
              key: 'dummy-condition', // ключ не используется, данные берутся из родительского объекта
              label: 'Condition',
              defaultValue: {},
            }),
            // ✨ Эффект – одним блоком
            fullWidth({
              type: 'event-effect-group',
              key: 'dummy-effect',
              label: 'Effect',
              defaultValue: {},
            }),
          ],
        },

        /**
         * PROBABILITIES
         */
        {
          value: "probabilistic",
          label: "Probabilities",

          fields: [
            {
              key: "probabilisticEffects",
              label: "Probabilistic Effects",
              type: "probabilistic-effects",
              defaultValue: [],
            },
          ],
        },
      ],
    },
  ],
};
```


## frontend\lib\schema-form\schemas\spec\operator-schema.ts

```ts
import { NodeFormSchema } from "../../types";

export const operatorSchema: NodeFormSchema = {
  nodeType: "operator",
  fields: [
    {
      key: "operator",
      label: "Operator",
      type: "select",
      defaultValue: "X",
      props: {
        options: [
          { value: "X", label: "X (Next)" },
          { value: "F", label: "F (Future)" },
          { value: "G", label: "G (Globally)" },
          { value: "U", label: "U (Until)" },
        ],
      },
    },
    // имя оператора не предусмотрено в исходнике, но можно добавить nameField() при желании
  ],
};
```


## frontend\lib\schema-form\schemas\spec\rule-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const ruleSchema: NodeFormSchema = {
  nodeType: "rule",
  fields: [
    nameField("Rule name"),
    {
      key: "when",
      label: "When (condition)",
      type: "textarea",
      defaultValue: "",
    },
    { key: "effect", label: "Effect", type: "textarea", defaultValue: "" },
  ],
};
```


## frontend\lib\schema-form\schemas\spec\state-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const stateSchema: NodeFormSchema = {
  nodeType: "state",
  fields: [
    nameField("State name"),
    {
      key: "valueType",
      label: "Value Type",
      type: "select",
      defaultValue: "int",
      props: {
        options: [
          { value: "int", label: "Integer" },
          { value: "enum", label: "Enumeration" },
          { value: "list", label: "List" },
        ],
      },
    },
    {
      key: "range.0",
      label: "Min",
      type: "number",
      conditional: (d) => d.valueType === "int",
      defaultValue: 0,
    },
    {
      key: "range.1",
      label: "Max",
      type: "number",
      conditional: (d) => d.valueType === "int",
      defaultValue: 100,
    },
    {
      key: "enumValues",
      label: "Enum Values",
      type: "enum-editor",
      conditional: (d) => d.valueType === "enum",
      defaultValue: [],
    },
    // listType динамический
    {
      key: "listType",
      label: "Entity Type",
      type: "select",
      conditional: (d) => d.valueType === "list",
      defaultValue: "",
      props: { options: [], placeholder: "Select entity" },
    },
    {
      key: "maxItems",
      label: "Max Items",
      type: "number",
      conditional: (d) => d.valueType === "list",
      defaultValue: 5,
    },
    {
      key: "initialValue",
      label: "Initial Value",
      type: "number",
      defaultValue: 0,
    },
  ],
};
```


## frontend\lib\schema-form\schemas\tula\consumer-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const consumerSchema: NodeFormSchema = {
  nodeType: "consumer",
  fields: [
    nameField("Consumer name"),
  ],
};
```


## frontend\lib\schema-form\schemas\tula\converter-schema.ts

```ts
import { type } from "os";
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const converterSchema: NodeFormSchema = {
  nodeType: "converter",
  fields: [
    nameField("Converter name"),
  ],
};
```


## frontend\lib\schema-form\schemas\tula\delay-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const delaySchema: NodeFormSchema = {
  nodeType: "delay",
  fields: [
    nameField("Delay name"),
    {
      key: "delaySteps",
      label: "Delay Steps",
      type: "number",
      defaultValue: 1,
      props: { min: 0 },
    },
  ],
};
```


## frontend\lib\schema-form\schemas\tula\end-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const endSchema: NodeFormSchema = {
  nodeType: "end",
  fields: [
    nameField("End name"),
    {
      key: "endType",
      label: "End Condition Type",
      type: "select",
      defaultValue: "win",
      props: {
        options: [
          { value: "win", label: "Win" },
          { value: "lose", label: "Lose" },
          { value: "draw", label: "Draw" },
        ],
      },
    },
  ],
};
```


## frontend\lib\schema-form\schemas\tula\gate-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const gateSchema: NodeFormSchema = {
  nodeType: "gate",
  fields: [
    nameField("Gate name"),
    {
      key: "gateType",
      label: "Routing Type",
      type: "select",
      defaultValue: "probabilistic",
      props: {
        options: [
          { value: "probabilistic", label: "Probabilistic" },
          { value: "conditional", label: "Conditional" },
        ],
      },
    },
    {
      key: "condition",
      label: "Condition",
      type: "textarea",
      conditional: (d) => d.gateType === "conditional",
      defaultValue: "",
    },
  ],
};
```


## frontend\lib\schema-form\schemas\tula\pool-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const poolSchema: NodeFormSchema = {
  nodeType: "pool",
  fields: [
    nameField("Pool name"),
    {
      key: "type",
      label: "Value Type",
      type: "select",
      defaultValue: "int",
      props: {
        options: [
          { value: "int", label: "Integer" },
          { value: "enum", label: "Enumeration" },
          { value: "list", label: "List" },
        ],
      },
    },
    {
      key: "range.0",
      label: "Min",
      type: "number",
      conditional: (d) => d.type === "int",
      defaultValue: 0,
    },
    {
      key: "range.1",
      label: "Max",
      type: "number",
      conditional: (d) => d.type === "int",
      defaultValue: 100,
    },
    {
      key: "enumValues",
      label: "Enum Values",
      type: "enum-editor",
      conditional: (d) => d.type === "enum",
      defaultValue: [],
    },
    {
      key: "listType",
      label: "Entity Type",
      type: "select",
      conditional: (d) => d.type === "list",
      defaultValue: "",
      props: { options: [], placeholder: "Select entity" }, // опции будут динамически подставлены
    },
    {
      key: "maxItems",
      label: "Max Items",
      type: "number",
      conditional: (d) => d.type === "list",
      defaultValue: 5,
    },
    {
      key: "initialValue",
      label: "Initial Value",
      type: "number",
      defaultValue: 0,
    },
    {
      key: "const",
      label: "Constant value (cannot be changed during simulation)",
      type: "checkbox",
      defaultValue: false,
    },
    { key: "value", label: "Current Value", type: "number", disabled: true },
  ],
};
```


## frontend\lib\schema-form\schemas\tula\source-schema.ts

```ts
import { NodeFormSchema } from "../../types";

export const sourceSchema: NodeFormSchema = {
  nodeType: "source",
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          value: "main",
          label: "Main",
          fields: [
            { key: "name", label: "Name", type: "text", defaultValue: "" },
          ],
        },
        {
          value: "distribution",
          label: "Distribution",
          fields: [
            {
              key: "distributionType",
              label: "Distribution Type",
              type: "select",
              defaultValue: "deterministic",
              props: {
                options: [
                  { value: "deterministic", label: "Deterministic" },
                  { value: "normal", label: "Normal" },
                  { value: "exponential", label: "Exponential" },
                  { value: "temporal", label: "Temporal" },
                ],
              },
            },
            // --- deterministic triggerEvent
            {
              key: "triggerEvent",
              label: "Trigger Event",
              type: "text",
              conditional: (d) => d.distributionType === "deterministic",
              defaultValue: "",
            },
            // --- normal: mean, stddev
            {
              key: "mean",
              label: "Mean",
              type: "number",
              conditional: (d) => d.distributionType === "normal",
              defaultValue: 0,
            },
            {
              key: "stddev",
              label: "Std Dev",
              type: "number",
              conditional: (d) => d.distributionType === "normal",
              defaultValue: 1,
            },
            // --- exponential: rate
            {
              key: "rate",
              label: "Rate",
              type: "number",
              conditional: (d) => d.distributionType === "exponential",
              defaultValue: 1,
            },
            // --- temporal: startTurn, interval
            {
              key: "startTurn",
              label: "Start Turn",
              type: "number",
              conditional: (d) => d.distributionType === "temporal",
              defaultValue: 1,
            },
            {
              key: "interval",
              label: "Interval (turns)",
              type: "number",
              conditional: (d) => d.distributionType === "temporal",
              defaultValue: 1,
            },
          ],
        },
      ],
    },
  ],
};
```


## frontend\lib\schema-form\schemas\tula\trigger-schema.ts

```ts
import { NodeFormSchema } from "../../types";
import { nameField } from "../basics/basic-fields";

export const triggerSchema: NodeFormSchema = {
  nodeType: "trigger",
  fields: [
    nameField("Trigger name"),
    {
      key: "triggerEvent",
      label: "Trigger Event",
      type: "select",                     // заменено
      defaultValue: "",
      props: {
        options: [],                      // опции будут подставлены динамически
        placeholder: "Select deterministic source",
      },
    },
  ],
};
```


## frontend\lib\schema-form\form-schemas.ts

```ts
import { entitySchema } from "./schemas/spec/entity-schema";
import { eventSchema } from "./schemas/spec/event-schema";
import { operatorSchema } from "./schemas/spec/operator-schema";
import { ruleSchema } from "./schemas/spec/rule-schema";
import { stateSchema } from "./schemas/spec/state-schema";
import { consumerSchema } from "./schemas/tula/consumer-schema";
import { converterSchema } from "./schemas/tula/converter-schema";
import { delaySchema } from "./schemas/tula/delay-schema";
import { endSchema } from "./schemas/tula/end-schema";
import { gateSchema } from "./schemas/tula/gate-schema";
import { poolSchema } from "./schemas/tula/pool-schema";
import { sourceSchema } from "./schemas/tula/source-schema";
import { triggerSchema } from "./schemas/tula/trigger-schema";
import { NodeFormSchema } from "./types";

// Карта: ключ – nodeType (как в useNodeDetails), значение – схема
export const formSchemas: Record<string, NodeFormSchema> = {
  source: sourceSchema,
  pool: poolSchema,
  consumer: consumerSchema,
  converter: converterSchema,
  gate: gateSchema,
  delay: delaySchema,
  end: endSchema,
  trigger: triggerSchema,
  entity: entitySchema,
  state: stateSchema,
  event: eventSchema,
  rule: ruleSchema,
  operator: operatorSchema,
};
```


## frontend\lib\schema-form\layout-helpers.ts

```ts
import { AnyField, LeafField } from "./types";

export const fullWidth = (field: AnyField) => ({ ...field, layout: { colSpan: 2 } }) as LeafField;
export const halfWidth = (field: AnyField) => ({ ...field, layout: { colSpan: 1 } }) as LeafField;
export const inlineGroup = (fields: AnyField[], groupName: string) =>
  fields.map(f => ({ ...f, layout: { ...f.layout, inline: true }, group: groupName })) as LeafField[];
```


## frontend\lib\schema-form\types.ts

```ts
// lib/schema-form/types.ts

export interface ValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  custom?: (value: unknown) => string | null;
}

// Общие свойства всех полей
interface BaseFieldCommon {
  key: string;
  label: string;
  defaultValue?: unknown;
  disabled?: boolean | ((data: Record<string, unknown>) => boolean);
  conditional?: (data: Record<string, unknown>) => boolean; // условие видимости
  validation?: ValidationRule[];
  group?: string;
  layout?: {
    colSpan?: 1 | 2 | 3;    // сколько колонок занимает поле (по умолчанию 1)
    className?: string;     // дополнительные CSS-классы
    inline?: boolean;       // если true, рендерится без обертки FormSection, можно группировать
  };
}

// Простые поля
interface CheckboxField extends BaseFieldCommon {
  type: "checkbox";
}

interface TextField extends BaseFieldCommon {
  type: "text";
}

interface NumberField extends BaseFieldCommon {
  type: "number";
  props?: { min?: number; max?: number; step?: number };
}

interface TextareaField extends BaseFieldCommon {
  type: "textarea";
}

export interface SelectField extends BaseFieldCommon {
  type: "select";
  props: {
    options: { value: string; label: string }[];
    placeholder?: string;
  };
}

interface EnumEditorField extends BaseFieldCommon {
  type: "enum-editor";
}

interface ArrayEditorField extends BaseFieldCommon {
  type: "array-editor";
}

interface ProbabilisticEffectsField extends BaseFieldCommon {
  type: "probabilistic-effects";
}

interface ConverterProbEffectsField extends BaseFieldCommon {
  type: "converter-prob-effects";
}
interface EventConditionField extends BaseFieldCommon {
  type: "event-condition";
}

interface EventEffectField extends BaseFieldCommon {
  type: "event-effect";
}

interface ConverterRatioField extends BaseFieldCommon {
  type: "converter-ratio";
}

interface EventConditionGroupField extends BaseFieldCommon {
  type: "event-condition-group";
}

interface EventEffectGroupField extends BaseFieldCommon {
  type: "event-effect-group";
}

interface CustomField extends BaseFieldCommon {
  type: "custom";
  render: (
    value: unknown,
    onChange: (key: string, value: unknown) => void,
    context?: unknown,
    currentData?: Record<string, unknown>
  ) => React.ReactNode;
}

interface GenerateEventGraphField extends BaseFieldCommon {
  type: "generate-event-graph";
}

// Вкладки
export interface TabsFieldSchema {
  type: "tabs";
  layout?: {
    colSpan?: 1 | 2 | 3;    // сколько колонок занимает поле (по умолчанию 1)
    className?: string;     // дополнительные CSS-классы
    inline?: boolean;       // если true, рендерится без обертки FormSection, можно группировать
  };
  tabs: {
    value: string;
    label: string;
    fields: AnyField[];
  }[];
}

// Массив под-объектов (states/events)
export interface ArraySubFormSchema {
  type: "array-subform";
  key: string;
  label: string;
  addLabel?: string;
  itemLabel?: (item: Record<string, unknown>) => string; // отображаемое имя элемента
  itemSchema: { fields: LeafField[] };
  conditional?: (data: Record<string, unknown>) => boolean;
  onAdd?: (newItem: Record<string, unknown>, context?: unknown) => void;
  onRemove?: (removedItem: Record<string, unknown>, index: number, context?: unknown) => void;
  layout?: {
    colSpan?: 1 | 2 | 3;    // сколько колонок занимает поле (по умолчанию 1)
    className?: string;     // дополнительные CSS-классы
    inline?: boolean;       // если true, рендерится без обертки FormSection, можно группировать
  };
}

// Все поля, исключая вкладки и массивы под-объектов
export type LeafField =
  | TextField
  | NumberField
  | TextareaField
  | SelectField
  | EnumEditorField
  | ArrayEditorField
  | ProbabilisticEffectsField
  | ConverterProbEffectsField
  | CustomField
  | CheckboxField
  | EventConditionField
  | EventEffectField
  | ConverterRatioField
  | EventConditionGroupField
  | EventEffectGroupField
  | GenerateEventGraphField
  ;

export type AnyField = LeafField | TabsFieldSchema | ArraySubFormSchema;

// Схема формы узла
export interface NodeFormSchema {
  nodeType: string;
  fields: AnyField[];
}
```


## frontend\lib\simulation\tree\hooks\use-simulation.ts

```ts
import { useCallback, useRef, useState } from "react";
import { useStore } from "@store/store";
import { edgeAnimationBus } from "@/app/features/edges/edge-animation-bus";
import { TreeAnimator } from "../tree-runtime";
import { StepResult, TransferTreeNode } from "shared";

const ANIMATION_DURATION = 1000;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeNodeType(node: { type?: string; data?: Record<string, unknown> }): string {
  const rawStruct = node.data?.struct;
  if (typeof rawStruct === "string" && rawStruct.trim()) {
    return rawStruct.toLowerCase();
  }

  const fromType = String(node.type ?? "").toLowerCase();
  return fromType.endsWith("node") ? fromType.slice(0, -4) : fromType;
}

function toSimNodes(nodes: Array<{ id: string; type?: string; data?: Record<string, unknown> }>) {
  return nodes.map((node) => ({
    id: node.id,
    type: normalizeNodeType(node),
    data: { ...(node.data ?? {}) },
  }));
}

function toSimEdges(edges: Array<{ id: string; source: string; target: string; data?: Record<string, unknown> }>) {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    data: { ...(edge.data ?? {}) },
  }));
}

export function useSimulation() {
  const runningRef = useRef(false);
  const animatingRef = useRef(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const runStep = useCallback(async (): Promise<StepResult | null> => {
    const nodes = useStore.getState().nodes;
    const edges = useStore.getState().edges;

    animatingRef.current = true;
    setIsAnimating(true);

    try {
      // 1. Fetch simulation step from backend API gateway
      const res = await fetch("/api/simulation/step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes: toSimNodes(nodes as any),
          edges: toSimEdges(edges as any),
        }),
      });

      if (!res.ok) {
        throw new Error("Simulation step request failed");
      }

      const plan = await res.json();

      if (plan.processedTrees === 0) {
        // Apply state patches immediately (like time changes)
        plan.statePatches?.forEach((patch: any) => {
          useStore.getState().updateNodeData(patch.nodeId, patch.data);
        });
        return plan;
      }

      // Initialize visualValue for all Pool nodes to their current value
      nodes.forEach((node) => {
        if (node.type === "poolNode" || node.data?.struct === "pool") {
          useStore.getState().updateNodeData(node.id, {
            visualValue: Number(node.data?.value) || 0,
          });
        }
      });

      // 2. Setup the animator with purely visual callbacks
      const animator = new TreeAnimator(
        {
          animateEdge: async (edgeId: string, unitId: string) => {
            edgeAnimationBus.emit({ edgeId, unitId });
            await wait(ANIMATION_DURATION);
          },

          withdrawUnit: async (tree: TransferTreeNode) => {
            // Decrement source node value visually
            const node = useStore.getState().nodes.find((n) => n.id === tree.sourceId);
            if (node && (node.type === "poolNode" || node.data?.struct === "pool")) {
              const currentVal = Number(node.data?.visualValue ?? node.data?.value) || 0;
              useStore.getState().updateNodeData(tree.sourceId, {
                visualValue: Math.max(0, currentVal - 1),
              });
            }
          },

          depositUnit: async (tree: TransferTreeNode) => {
            // Increment target node value visually
            const node = useStore.getState().nodes.find((n) => n.id === tree.targetId);
            if (node && (node.type === "poolNode" || node.data?.struct === "pool")) {
              const currentVal = Number(node.data?.visualValue ?? node.data?.value) || 0;
              useStore.getState().updateNodeData(tree.targetId, {
                visualValue: currentVal + 1,
              });
            }
          },

          finalizeTree: async () => {
            // Visual finalization callback
          },
        },
        ANIMATION_DURATION
      );

      // 3. Run the animations sequentially by priority groups
      for (const group of plan.groups) {
        await animator.animateForest(group);
      }

      // 4. Clear visualValue from all nodes to revert display to authoritative value
      useStore.getState().nodes.forEach((node) => {
        if (node.data?.visualValue !== undefined) {
          useStore.getState().updateNodeData(node.id, {
            visualValue: undefined,
          });
        }
      });

      // 5. Apply the authoritative state patches from the server to guarantee consistency
      plan.statePatches?.forEach((patch: any) => {
        useStore.getState().updateNodeData(patch.nodeId, patch.data);
      });

      const lastEndEvent = plan.events?.find(
        (event: any) => event.type === "GAME_END"
      );

      if (lastEndEvent && runningRef.current) {
        runningRef.current = false;
        setIsRunning(false);
      }

      return plan;
    } catch (error) {
      console.error("Simulation step failed:", error);
      runningRef.current = false;
      setIsRunning(false);
      return null;
    } finally {
      animatingRef.current = false;
      setIsAnimating(false);
    }
  }, []);

  const step = useCallback(async (): Promise<StepResult | null> => {
    if (animatingRef.current || runningRef.current) return null;
    return runStep();
  }, [runStep]);

  const start = useCallback((interval = 1000) => {
    if (runningRef.current || animatingRef.current) return;

    runningRef.current = true;
    setIsRunning(true);

    const loop = async () => {
      while (runningRef.current) {
        await runStep();
        if (!runningRef.current) break;
        await wait(interval);
      }
      setIsRunning(false);
    };

    loop().catch((error) => {
      console.error("Simulation loop failed", error);
      runningRef.current = false;
      setIsRunning(false);
      animatingRef.current = false;
      setIsAnimating(false);
    });
  }, [runStep]);

  const stop = useCallback(() => {
    runningRef.current = false;
    setIsRunning(false);
  }, []);

  return {
    step,
    start,
    stop,
    isRunning,
    isAnimating,
  };
}
```


## frontend\lib\simulation\tree\tree-runtime.ts

```ts
import { AnimationCallbacks, TransferTreeNode } from "shared";

function yieldToPaint(): Promise<void> {
  if (
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function"
  ) {
    return new Promise((resolve) => window.requestAnimationFrame(() => resolve()));
  }

  return new Promise((resolve) => setTimeout(resolve, 0));
}

function clampAmount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function createUnitId(edgeId: string, index: number): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  return uuid ?? `${edgeId}:${index}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
}

export class TreeAnimator {
  constructor(
    private readonly callbacks: AnimationCallbacks,
    private readonly edgeAnimationMs = 1000,
  ) {}

  async animateTree(tree: TransferTreeNode): Promise<void> {
    const units = clampAmount(tree.amount);
    if (units <= 0) return;

    for (let index = 0; index < units; index += 1) {
      const unitId = createUnitId(tree.edgeId, index);

      // 1) Withdraw first, then yield so the UI paints the new balance
      if (!tree.skipWithdraw) {
        await this.callbacks.withdrawUnit(tree, index);
        await yieldToPaint();
      }

      // 2) Animate exactly one particle
      await this.callbacks.animateEdge(tree.edgeId, unitId);

      // 3) Deposit after the particle arrives, then yield again
      await this.callbacks.depositUnit(tree, index);
      await yieldToPaint();
    }

    // Only after all units of the current edge are done do we process children.
    if (tree.children.length > 0) {
      await Promise.all(tree.children.map((child) => this.animateTree(child)));
    }

    // Finalize only after the whole tree finished animating.
    await this.callbacks.finalizeTree?.(tree);
  }

  async animateForest(trees: TransferTreeNode[]): Promise<void> {
    const CONCURRENCY_LIMIT = 5;
    for (let i = 0; i < trees.length; i += CONCURRENCY_LIMIT) {
      const chunk = trees.slice(i, i + CONCURRENCY_LIMIT);
      await Promise.all(chunk.map((tree) => this.animateTree(tree)));
    }
  }
}
```


## frontend\lib\active-canvas-context.tsx

```tsx
// lib/active-canvas-context.tsx
import { createContext, useContext } from 'react';
import { XYPosition } from '@xyflow/react';
import { StructType } from "shared";

export type ActiveCanvasContextValue = {
  screenToFlowPosition: (pos: XYPosition) => XYPosition;
  addNode: (struct: StructType, position: XYPosition) => void;
};

const ActiveCanvasContext = createContext<ActiveCanvasContextValue | null>(null);

export const ActiveCanvasProvider = ActiveCanvasContext.Provider;
export const useActiveCanvas = () => {
  const ctx = useContext(ActiveCanvasContext);
  if (!ctx) throw new Error('useActiveCanvas must be used inside ActiveCanvasProvider');
  return ctx;
};
```


## frontend\lib\concrete-config-guard.ts

```ts
let isOpen = false;

export function isConcreteConfigOpen() {
  return isOpen;
}

export function setConcreteConfigOpen(open: boolean) {
  isOpen = open;
}
```


## frontend\lib\node-info-fields.ts

```ts
// lib/node-info-fields.ts
import { StructType } from "shared";
import { ErasableNodeData } from '@shared-types/xyflow';

export type InfoField =
  | { key: string; value: string | number; collapsible?: false }
  | { key: string; items: string[]; collapsible: true };

export function generateInfoFields(
  struct: StructType,
  data?: ErasableNodeData,
): InfoField[] {
  if (!data) return [];

  switch (struct) {
    case StructType.Source: {
      const fields: InfoField[] = [];
      const distributionType = data.distributionType as string | undefined;
      const triggerEvent = data.triggerEvent as string | undefined;
      const mean = data.mean as number | undefined;
      const stddev = data.stddev as number | undefined;
      const rate = data.rate as number | undefined;
      const startTurn = data.startTurn as number | undefined;
      const interval = data.interval as number | undefined;

      if (distributionType) {
        fields.push({ key: 'Type', value: distributionType });
      }

      if (distributionType === 'deterministic') {
        if (triggerEvent) fields.push({ key: 'Trigger', value: triggerEvent });
      } else if (distributionType === 'normal') {
        if (mean !== undefined && mean !== null) fields.push({ key: 'μ', value: mean });
        if (stddev !== undefined && stddev !== null) fields.push({ key: 'σ', value: stddev });
      } else if (distributionType === 'exponential') {
        if (rate !== undefined && rate !== null) fields.push({ key: 'λ', value: rate });
      } else if (distributionType === 'temporal') {
        if (startTurn !== undefined && startTurn !== null) fields.push({ key: 'Start(on turn)', value: startTurn });
        if (interval !== undefined && interval !== null) fields.push({ key: 'Interval(turn(s))', value: interval });
      }
      return fields;
    }

    case StructType.Consumer: {
      return [];
    }

    case StructType.Converter: {
      return [];
    }

    case StructType.Gate: {
      const fields: InfoField[] = [];
      const gateType = data.gateType as string | undefined;
      const condition = data.condition as string | undefined;
      if (gateType) fields.push({ key: 'Type', value: gateType });
      if (condition) {
        const short = condition.length > 15 ? condition.slice(0, 12) + '…' : condition;
        fields.push({ key: 'Cond', value: short });
      }
      return fields;
    }

    case StructType.Delay: {
      const fields: InfoField[] = [];
      const delaySteps = data.delaySteps as number | undefined;
      if (delaySteps !== undefined) fields.push({ key: 'Delay', value: `${delaySteps}t` });
      return fields;
    }

    case StructType.Trigger: {
      const fields: InfoField[] = [];
      const triggerEvent = data.triggerEvent as string | undefined;
      if (triggerEvent) fields.push({ key: 'Event', value: triggerEvent });
      return fields;
    }

    case StructType.End: {
      const fields: InfoField[] = [];
      const endType = data.endType as string | undefined;
      if (endType) fields.push({ key: 'Result', value: endType });
      return fields;
    }

    case StructType.Entity: {
      const fields: InfoField[] = [];
      const states = data.states as unknown[] | undefined;
      const events = data.events as unknown[] | undefined;
      const expanded = data.expanded as boolean | undefined;
      fields.push({ key: 'States', value: states?.length || 0 });
      fields.push({ key: 'Events', value: events?.length || 0 });
      if (expanded !== undefined) fields.push({ key: 'Expanded', value: expanded ? 'yes' : 'no' });
      return fields;
    }

    case StructType.Pool:
    case StructType.State: {
      const fields: InfoField[] = [];
      const type = data.type as string | undefined;
      const range = data.range as [number, number] | undefined;
      const enumValues = data.enumValues as unknown[] | undefined;
      const listType = data.listType as string | undefined;
      const maxItems = data.maxItems as number | undefined;
      const initialValue = data.initialValue as number | string | undefined;
      const value = data.value as number | string | undefined;
      if (type) fields.push({ key: 'Type', value: type });
      if (type === 'int' && range) fields.push({ key: 'Range', value: `${range[0]}–${range[1]}` });
      if (type === 'enum' && enumValues?.length) fields.push({ key: 'Enum values', value: enumValues.length });
      if (type === 'list') {
        if (listType) fields.push({ key: 'Of entity', value: listType });
        if (maxItems) fields.push({ key: 'Max items', value: maxItems });
      }
      if (initialValue !== undefined) fields.push({ key: 'Init', value: initialValue });
      const displayValue = data.visualValue !== undefined ? data.visualValue : value;
      if (displayValue !== undefined && struct === StructType.Pool) {
        fields.push({ key: 'Current', value: displayValue as string | number });
      }
      return fields;
    }

    case StructType.Event: {
      const fields: InfoField[] = [];
      const requires = data.requires as string | undefined;
      const effect = data.effect as string | undefined;
      const cooldown = data.cooldown as number | undefined;
      const probabilisticEffects = data.probabilisticEffects as Array<{ id: string; effect: string; probability: number }> | undefined;
      if (requires) {
        const short = requires.length > 20 ? requires.slice(0, 17) + '…' : requires;
        fields.push({ key: 'Requires', value: short });
      }
      if (effect) {
        const short = effect.length > 20 ? effect.slice(0, 17) + '…' : effect;
        fields.push({ key: 'Effect', value: short });
      }
      if (probabilisticEffects?.length) {
        const effectStrings = probabilisticEffects.map(
          (eff) => `P[${eff.effect}] = ${eff.probability}`,
        );
        if (effectStrings.length === 1) {
          fields.push({ key: 'Prob effect', value: effectStrings[0] });
        } else {
          fields.push({ key: 'Probabilistic effects', items: effectStrings, collapsible: true });
        }
      }
      if (cooldown) fields.push({ key: 'Cooldown', value: `${cooldown}t` });
      return fields;
    }

    case StructType.Rule: {
      const fields: InfoField[] = [];
      const when = data.when as string | undefined;
      const effect = data.effect as string | undefined;
      if (when) {
        const short = when.length > 20 ? when.slice(0, 17) + '…' : when;
        fields.push({ key: 'When', value: short });
      }
      if (effect) {
        const short = effect.length > 20 ? effect.slice(0, 17) + '…' : effect;
        fields.push({ key: 'Then', value: short });
      }
      return fields;
    }

    case StructType.Operator: {
      const fields: InfoField[] = [];
      const operator = data.operator as string | undefined;
      if (operator) fields.push({ key: 'Op', value: operator });
      return fields;
    }

    default:
      return [];
  }
}
```


## frontend\lib\utils.ts

```ts
import { MarkerType } from "@xyflow/react";
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const markerEnd = {
  type: MarkerType.ArrowClosed,
  width: 12,
  height: 12,
  color: "#888",
};
```


## shared\src\enums.ts

```ts
export enum ValueMode {
  Literal = 'literal',
  State = 'state',
  StateWithOperation = 'stateWithOperation'
}

export enum Scope {
  Self = 'self',
  Target = 'target'
}

export enum Operator {
  Plus = '+',
  Minus = '-',
  Set = '=',
  Add = 'add',
  Remove = 'remove',
  Pop = 'pop',
  PopLast = 'popLast',
  RemoveAt = 'removeAt',
  Peek = 'peek',
}

export enum BooleanOperator {
  Equal = '==',
  NotEqual = '!=',
  More = '>',
  Less = '<',
  MoreOrEqual = '>=',
  LessOrEqual = '<='
}

export enum EdgeBlock {
  Resource = 'resource',
  Trigger = 'trigger'
}

export enum EdgeSubtype {
  Default = 'default',
  Conditional = 'conditional',
  Probabilistic = 'probabilistic',
  Modifier = 'modifier'
}

export enum AbstractStateType {
  Int = 'int',
  Enum = 'enum',
  List = 'list'
}

export enum GateType {
  Probabilistic = 'probabilistic',
  Conditional = 'conditional'
}

export enum DistributionType {
  Deterministic = 'deterministic',
  Normal = 'normal',
  Exponential = 'exponential',
  Temporal = 'temporal'
}

export enum EndType {
  Win = 'win',
  Lose = 'lose',
  Draw = 'draw'
}

export enum StructType {
  Source = "Source",
  Pool = "Pool",
  Consumer = "Consumer",
  Converter = "Converter",
  Gate = "Gate",
  Random = "Random",
  Delay = "Delay",
  Trigger = "Trigger",
  End = "End",
  Entity = "Entity",
  State = "State",
  Event = "Event",
  Rule = "Rule",
  Operator = "Operator",
}

export enum EdgesTypes {
  DEFAULT = "Default",
  SMOOTH_STEP = "SmoothStep",
  BEZIER = "Bezier",
}
```


## shared\src\index.ts

```ts
export * from "./enums";
export * from "./simulation-types";
export * from "./simulation-utils";
```


## shared\src\simulation-types.ts

```ts
export type NodeId = string;
export type EdgeId = string;

export const NodePriority: Record<string, number> = {
  Source: 0,
  Consumer: 1,
  Pool: 2,
  Converter: 2,
  Gate: 2,
  Random: 2,
  Delay: 2,
  Trigger: 2,
  End: 2,
  Entity: 2,
  State: 2,
  Event: 2,
  Rule: 2,
  Operator: 2,
};

export interface SimNode {
  id: NodeId;
  type: string;
  data: Record<string, unknown>;
}

export interface SimEdge {
  id: EdgeId;
  source: NodeId;
  target: NodeId;
  data: Record<string, unknown>;
}

// Inner node state
export type PoolSimState = { type: "pool"; value: number };
export type DelaySimState = { type: "delay"; buffer: Array<{ id: string; amount: number; remainingSteps: number }> };
export type NodeState = PoolSimState | DelaySimState | { type: "default" };

export interface SimState {
  time: number;
  nodeStates: Map<NodeId, NodeState>;
}

// Transfer task before animation
export interface TransferTask {
  priority: number;
  sourceId: NodeId;
  targetId: NodeId;
  amount: number;
  skipWithdraw?: boolean;
  isTrigger: boolean;
  depth?: number;
}

// Animation token for UI
export interface Token {
  id: string;
  edgeId: EdgeId;
  sourceId: NodeId;
  targetId: NodeId;
  unitIndex: number;
  progress: number;
  startedAt: number;
  duration: number;
  isLast: boolean;
}

export type TransferEvent = {
  type: "TRANSFER";
  sourceId: string;
  targetId: string;
  amount: number;
  depth?: number;
};

export type NodeCommitEvent = {
  type: "NODE_COMMIT";
  nodeId: string;
  data: Record<string, unknown>;
};

export type SimEvent =
  | { type: "TOKEN_START"; token: Token }
  | { type: "TOKEN_FINISH"; token: Token }
  | { type: "NODE_UPDATED"; nodeId: string; data: Record<string, unknown> }
  | TransferEvent
  | NodeCommitEvent;

export type UnitEvent = {
  id: string;
  sourceId: string;
  targetId: string;
  unitIndex: number;
  total: number;
};

// Tree Types
export type TreeNodePriority = 0 | 1 | 2 | 3;

export type GameEndResult = "win" | "lose" | "draw";

export interface TransferTreeNode {
  id: string;
  sourceId: string;
  targetId: string;
  edgeId: string;
  amount: number;
  priority: TreeNodePriority;
  skipWithdraw: boolean;
  isTrigger: boolean;
  children: TransferTreeNode[];
  sourceType?: string;
  targetType?: string;
  edgeBlock?: string;
  edgeSubtype?: string;
  path?: string;
  bufferEntryId?: string;
}

export interface TreeBuildContext {
  graph: any; // SimGraph but dynamic typed to prevent circular imports
  nodeStates: Map<string, NodeState>;
  time: number;
  random?: () => number;
  commitStore?: (nodeId: string, data: Record<string, unknown>) => void;
}

export type TreeStoreCommitCallback = (nodeId: string, data: Record<string, unknown>) => void | Promise<void>;

export type TreeCommitEvent =
  | {
      type: "NODE_UPDATED";
      nodeId: string;
      data: Record<string, unknown>;
    }
  | {
      type: "DELAY_BUFFERED";
      nodeId: string;
      amount: number;
      remainingSteps: number;
    }
  | {
      type: "GAME_END";
      nodeId: string;
      result: GameEndResult;
    }
  | {
      type: "TREE_COMMITTED";
      treeId: string;
      rootSourceId: string;
      rootTargetId: string;
      amount: number;
    };

export interface AnimationCallbacks {
  animateEdge: (edgeId: string, unitId: string) => Promise<void>;
  withdrawUnit: (tree: TransferTreeNode, unitIndex: number) => void | Promise<void>;
  depositUnit: (tree: TransferTreeNode, unitIndex: number) => void | Promise<void>;
  finalizeTree?: (tree: TransferTreeNode) => Promise<void> | void;
}

export interface StepResult {
  trees: TransferTreeNode[];
  groups: TransferTreeNode[][];
  processedTrees: number;
  events: TreeCommitEvent[];
  time: number;
}

export interface TreeEngineOptions {
  commitStore?: TreeStoreCommitCallback;
  random?: () => number;
}

export interface Graph {
  id: number;
  countComponents: number;
  owner: string;
  created: string;
  modified: string;
  title: string;
  description: string;
}
```


## shared\src\simulation-utils.ts

```ts
import { EdgeBlock, EdgeSubtype } from "./enums";
import { SimEdge, SimNode } from "./simulation-types";

export function clampInt(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function getNodeType(node: SimNode | undefined): string {
  return String(node?.type ?? "").toLowerCase();
}

export const isTriggerEdge = (edge: SimEdge): boolean => edge.data?.edgeBlock === EdgeBlock.Trigger;
export const isConditionalEdge = (edge: SimEdge): boolean => edge.data?.edgeSubtype === EdgeSubtype.Conditional;
export const isProbabilisticEdge = (edge: SimEdge): boolean =>
  edge.data?.edgeSubtype === EdgeSubtype.Probabilistic ||
  typeof edge.data?.probabilityValue === 'number' ||
  typeof edge.data?.probability === "number";
export const isModifierEdge = (edge: SimEdge): boolean => edge.data?.edgeSubtype === EdgeSubtype.Modifier;

export function resolveEdgeValue(
  edge: { id: string; source: string; target: string; data?: { value?: number; edgeBlock?: string; edgeSubtype?: string } },
  edges: Array<{ id: string; source: string; target: string; data?: { value?: number; edgeBlock?: string; edgeSubtype?: string } }>,
  nodes: Array<{ id: string; type?: string; data?: { struct?: string } }>,
  visited: Set<string> = new Set()
): number {
  if (visited.has(edge.id)) return 1;
  visited.add(edge.id);

  const sourceNode = nodes.find((n) => n.id === edge.source);
  const isSourceNodeEditable = sourceNode && (
    ["sourceNode", "poolNode", "converterNode", "stateNode", "valueNode", "source", "pool", "converter", "state", "value"].includes(sourceNode.type ?? "") ||
    ["source", "pool", "converter", "state", "value"].includes(String(sourceNode.data?.struct ?? "").toLowerCase())
  );

  if (isSourceNodeEditable && typeof edge.data?.value === "number") {
    return edge.data.value;
  }

  const sourceNodeId = edge.source;
  const incomingEdges = edges.filter(
    (e) =>
      e.target === sourceNodeId &&
      e.data?.edgeBlock !== EdgeBlock.Trigger &&
      e.data?.edgeSubtype !== EdgeSubtype.Modifier
  );

  for (const incEdge of incomingEdges) {
    const val = resolveEdgeValue(incEdge, edges, nodes, visited);
    if (val > 0) {
      return val;
    }
  }

  return 1;
}
```


## docker-compose.yml

```yml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    ports:
      - "5000:5000"
    environment:
      - PORT=5000
      - NODE_ENV=production
    restart: always

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - NODE_ENV=production
      - BACKEND_URL=http://backend:5000
    depends_on:
      - backend
    restart: always
```


## Dockerfile.backend

```backend
# Dockerfile.backend
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy root package files and lockfile
COPY package.json package-lock.json ./
# Copy package.json of all packages
COPY backend/package.json ./backend/
COPY shared/package.json ./shared/

# Install dependencies (workspaces support)
RUN npm ci --legacy-peer-deps

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY shared ./shared
COPY backend ./backend

# Build the backend
RUN npm run build -w backend

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Copy necessary files
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/backend/package.json ./backend/package.json
COPY --from=builder /app/backend/dist ./backend/dist

EXPOSE 5000

CMD ["npm", "run", "start", "-w", "backend"]
```


## Dockerfile.frontend

```frontend
# Dockerfile.frontend
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy root package files and lockfile
COPY package.json package-lock.json ./
# Copy package.json of all packages
COPY frontend/package.json ./frontend/
COPY shared/package.json ./shared/

# Install dependencies (workspaces support)
RUN npm ci --legacy-peer-deps

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY shared ./shared
COPY frontend ./frontend

# Disable Next.js telemetry
ENV NEXT_TELEMETRY_DISABLED=1

# Build the frontend
RUN npm run build -w frontend

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# Copy necessary files
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/frontend ./frontend

EXPOSE 3000

CMD ["npm", "run", "start", "-w", "frontend"]
```

