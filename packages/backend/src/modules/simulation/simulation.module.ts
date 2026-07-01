import { Module } from '@nestjs/common';
import { SimulationController } from './api/simulation.controller';
import { SimulationService } from './application/simulation.service';
import { SimulationGateway } from './api/simulation.gateway';

import { SimulationWorkerService } from './infrastructure/simulation-worker.service';

@Module({
  controllers: [SimulationController],
  providers: [SimulationService, SimulationWorkerService, SimulationGateway],
})
export class SimulationModule {}
