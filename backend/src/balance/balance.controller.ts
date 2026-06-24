import { Body, Controller, HttpCode, HttpStatus, Post, Get, Param, Inject, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { BalanceService } from './balance.service';
import { BalanceDto } from '../dto/balance.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Balance')
@UseGuards(JwtAuthGuard)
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
