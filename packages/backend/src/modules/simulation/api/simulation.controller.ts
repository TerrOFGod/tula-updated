import { Body, Controller, HttpCode, HttpStatus, Post, Inject, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SimulationService } from '../application/simulation.service';
import { SimulationWorkerService } from '../infrastructure/simulation-worker.service';
import { SimulationStepDto, SimulationRunDto, ScenarioAnalysisDto } from './dto/simulation.dto';
import { JwtAuthGuard } from '../../auth/api/jwt-auth.guard';
import { GraphMapper } from '../../graphs/application/graph.mapper';

@ApiTags('Simulation')
@UseGuards(JwtAuthGuard)
@Controller('simulation')
export class SimulationController {
  constructor(
    @Inject(SimulationService)
    private readonly simulationService: SimulationService,
    @Inject(SimulationWorkerService)
    private readonly workerService: SimulationWorkerService
  ) {}

  @Post('step')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Execute one simulation step' })
  @ApiResponse({ status: 200, description: 'Calculates the node values for the next step.' })
  step(@Body() body: SimulationStepDto) {
    const nodes = GraphMapper.toDomainNodes(body.nodes);
    const edges = GraphMapper.toDomainEdges(body.edges);
    return this.simulationService.step(nodes as any, edges as any, 'turn', undefined, undefined, body.parameters);
  }

  @Post('deadlock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Detect graph deadlock states' })
  @ApiResponse({ status: 200, description: 'Returns deadlocked nodes.' })
  deadlock(@Body() body: SimulationStepDto) {
    const nodes = GraphMapper.toDomainNodes(body.nodes);
    const edges = GraphMapper.toDomainEdges(body.edges);
    return this.workerService.detectDeadlocks(nodes as any, edges as any, body.parameters);
  }

  @Post('clustering')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Compute graph clustering modularity' })
  @ApiResponse({ status: 200, description: 'Returns clustering modularity score and partitions.' })
  clustering(@Body() body: SimulationStepDto) {
    const nodes = GraphMapper.toDomainNodes(body.nodes);
    const edges = GraphMapper.toDomainEdges(body.edges);
    return this.workerService.computeModularity(nodes as any, edges as any, body.parameters);
  }

  @Post('scenario')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Analyze scenario script execution' })
  @ApiResponse({ status: 200, description: 'Executes scenario steps on nodes/edges.' })
  scenario(@Body() body: ScenarioAnalysisDto) {
    const nodes = GraphMapper.toDomainNodes(body.nodes);
    const edges = GraphMapper.toDomainEdges(body.edges);
    return this.workerService.analyzeScenario(nodes as any, edges as any, body.scenarioScript, body.parameters);
  }

  @Post('run')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Run complete multi-step simulation' })
  @ApiResponse({ status: 200, description: 'Simulates multiple steps and returns timeline history.' })
  run(@Body() body: SimulationRunDto) {
    const nodes = GraphMapper.toDomainNodes(body.nodes);
    const edges = GraphMapper.toDomainEdges(body.edges);
    return this.simulationService.run(nodes as any, edges as any, body.steps, body.parameters);
  }

  @Post('simtrace')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Run Monte-Carlo SimTrace Analytics' })
  @ApiResponse({ status: 200, description: 'Runs N iterations of K steps and returns analytics.' })
  simtrace(@Body() body: any) {
    const nodes = GraphMapper.toDomainNodes(body.nodes);
    const edges = GraphMapper.toDomainEdges(body.edges);
    return this.workerService.generateSimTraceAnalytics(nodes as any, edges as any, body.kSteps, body.nIterations, body.parameters);
  }
}
