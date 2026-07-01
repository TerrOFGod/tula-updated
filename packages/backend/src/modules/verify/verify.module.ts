import { Module } from '@nestjs/common';
import { VerifyController } from './api/verify.controller';
import { VerifyService } from './application/verify.service';
import { CliRunnerService } from './infrastructure/cli-runner.service';

@Module({
  controllers: [VerifyController],
  providers: [CliRunnerService, VerifyService],
})
export class VerifyModule {}
