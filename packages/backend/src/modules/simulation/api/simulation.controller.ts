import { Body, Controller, HttpCode, HttpStatus, Post, Inject, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SimulationService } from '../application/simulation.service';
import { SimulationWorkerService } from '../infrastructure/simulation-worker.service';
import { SimulationStepDto, SimulationRunDto, ScenarioAnalysisDto } from './dto/simulation.dto';
import { JwtAuthGuard } from '../../auth/api/jwt-auth.guard';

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
    return this.simulationService.step(body.nodes as any, body.edges as any);
  }

  @Post('deadlock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Detect graph deadlock states' })
  @ApiResponse({ status: 200, description: 'Returns deadlocked nodes.' })
  deadlock(@Body() body: SimulationStepDto) {
    return this.workerService.detectDeadlocks(body.nodes as any, body.edges as any);
  }

  @Post('clustering')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Compute graph clustering modularity' })
  @ApiResponse({ status: 200, description: 'Returns clustering modularity score and partitions.' })
  clustering(@Body() body: SimulationStepDto) {
    return this.workerService.computeModularity(body.nodes as any, body.edges as any);
  }

  @Post('scenario')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Analyze scenario script execution' })
  @ApiResponse({ status: 200, description: 'Executes scenario steps on nodes/edges.' })
  scenario(@Body() body: ScenarioAnalysisDto) {
    return this.workerService.analyzeScenario(body.nodes as any, body.edges as any, body.scenarioScript);
  }

  @Post('run')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Run complete multi-step simulation' })
  @ApiResponse({ status: 200, description: 'Simulates multiple steps and returns timeline history.' })
  run(@Body() body: SimulationRunDto) {
    return this.simulationService.run(body.nodes as any, body.edges as any, body.steps);
  }
}
