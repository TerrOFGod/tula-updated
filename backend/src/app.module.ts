import { Module } from '@nestjs/common';
import { SimulationModule } from './simulation/simulation.module';
import { VerifyModule } from './verify/verify.module';
import { BalanceModule } from './balance/balance.module';

@Module({
  imports: [SimulationModule, VerifyModule, BalanceModule],
})
export class AppModule {}
