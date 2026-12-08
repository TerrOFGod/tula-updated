import { Module } from '@nestjs/common';
import { VerifyController } from './api/verify.controller';
import { DroneStackController } from './drone-stack/drone-stack.controller';
import { VerifyUseCase } from './application/verify.use-case';
import { VerificationDispatcher } from './application/verification.dispatcher';
import { NuSMVExecutor } from './infrastructure/nusmv.executor';
import { SpinExecutor } from './infrastructure/spin.executor';
import { PrismExecutor } from './infrastructure/prism.executor';
import { TemporaryFileService } from '../../infrastructure/filesystem/temporary-file.service';
import { CommandExecutor } from '../../infrastructure/process/command-executor';

@Module({
  controllers: [VerifyController, DroneStackController],
  providers: [
    VerifyUseCase,
    VerificationDispatcher,
    NuSMVExecutor,
    SpinExecutor,
    PrismExecutor,
    TemporaryFileService,
    CommandExecutor,
  ],
})
export class VerifyModule {}
