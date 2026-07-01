import { Body, Controller, HttpCode, HttpStatus, Post, Get, Param, Inject, UseGuards, BadRequestException, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { BalanceService } from '../application/balance.service';
import { BalanceRequestDto } from './dto/balance.dto';
import { JwtAuthGuard } from '../../auth/api/jwt-auth.guard';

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
  async balance(@Body() body: BalanceRequestDto) {
    const result = await this.balanceService.balance(body);
    if (result.isFailure) {
      throw new BadRequestException(result.error?.message || 'Failed to balance');
    }
    return result.getValue();
  }

  @Post('run')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start asynchronous balance job' })
  @ApiResponse({ status: 200, description: 'Asynchronous balance job started, returns jobId.' })
  async startBalance(@Body() body: BalanceRequestDto) {
    const result = await this.balanceService.startBalance(body);
    if (result.isFailure) {
      throw new BadRequestException(result.error?.message || 'Failed to start balance');
    }
    return { jobId: result.getValue() };
  }

  @Get('status/:jobId')
  @ApiOperation({ summary: 'Get status of asynchronous balance job' })
  @ApiParam({ name: 'jobId', description: 'Unique identifier of the balance job' })
  @ApiResponse({ status: 200, description: 'Returns current state, progress, and/or result of the job.' })
  async getJobStatus(@Param('jobId') jobId: string) {
    const result = await this.balanceService.getJobStatus(jobId);
    if (result.isFailure) {
      throw new NotFoundException(result.error?.message || 'Job not found');
    }
    return result.getValue();
  }

  @Post('abort/:jobId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Abort a running balance job' })
  @ApiParam({ name: 'jobId', description: 'Unique identifier of the balance job' })
  @ApiResponse({ status: 200, description: 'Aborts and cancels the job.' })
  async abortJob(@Param('jobId') jobId: string) {
    const result = await this.balanceService.abortJob(jobId);
    if (result.isFailure) {
      throw new NotFoundException(result.error?.message || 'Job not found');
    }
    return { status: 'aborted' };
  }
}
