import { Module } from '@nestjs/common';
import { VerifyController } from './api/verify.controller';
import { VerifyService } from './application/verify.service';

@Module({
  controllers: [VerifyController],
  providers: [VerifyService],
})
export class VerifyModule {}
