import { Module } from '@nestjs/common';
import { SimulationController } from './simulation.controller';
import { SimulationService } from './simulation.service';
import { SimulationGateway } from './simulation.gateway';

import { SimulationWorkerService } from './simulation-worker.service';

@Module({
  controllers: [SimulationController],
  providers: [SimulationService, SimulationWorkerService, SimulationGateway],
})
export class SimulationModule {}
