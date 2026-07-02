import { Body, Controller, HttpCode, HttpStatus, Post, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { BalanceUseCase } from '../application/balance.use-case';
import { BalanceRequestDto } from './dto/balance.dto';
import { JwtAuthGuard } from '../../auth/api/jwt-auth.guard';
import { DomainException } from '../../../core/exceptions/domain.exception';
import { GraphMapper } from '../../graphs/application/graph.mapper';

@ApiTags('Balance')
@UseGuards(JwtAuthGuard)
@Controller('balance')
export class BalanceController {
  constructor(
    private readonly balanceUseCase: BalanceUseCase
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Calculate token balance synchronously' })
  @ApiResponse({ status: 200, description: 'Token balance computed successfully.' })
  async balance(@Body() body: BalanceRequestDto) {
    const request = {
      ...body,
      nodes: GraphMapper.toDomainNodes(body.nodes),
      edges: GraphMapper.toDomainEdges(body.edges),
    };
    const result = await this.balanceUseCase.executeSync(request as any);
    if (result.isFailure) {
      throw new DomainException(result.error as any);
    }
    return result.getValue();
  }

  @Post('run')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start asynchronous balance job' })
  @ApiResponse({ status: 200, description: 'Asynchronous balance job started, returns jobId.' })
  async startBalance(@Body() body: BalanceRequestDto) {
    const request = {
      ...body,
      nodes: GraphMapper.toDomainNodes(body.nodes),
      edges: GraphMapper.toDomainEdges(body.edges),
    };
    const result = await this.balanceUseCase.executeAsync(request as any);
    if (result.isFailure) {
      throw new DomainException(result.error as any);
    }
    return { jobId: result.getValue() };
  }

  @Get('status/:jobId')
  @ApiOperation({ summary: 'Get status of asynchronous balance job' })
  @ApiParam({ name: 'jobId', description: 'Unique identifier of the balance job' })
  @ApiResponse({ status: 200, description: 'Returns current state, progress, and/or result of the job.' })
  async getJobStatus(@Param('jobId') jobId: string) {
    const result = await this.balanceUseCase.getJobStatus(jobId);
    if (result.isFailure) {
      throw new DomainException(result.error as any);
    }
    return result.getValue();
  }

  @Post('abort/:jobId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Abort a running balance job' })
  @ApiParam({ name: 'jobId', description: 'Unique identifier of the balance job' })
  @ApiResponse({ status: 200, description: 'Aborts and cancels the job.' })
  async abortJob(@Param('jobId') jobId: string) {
    const result = await this.balanceUseCase.abortJob(jobId);
    if (result.isFailure) {
      throw new DomainException(result.error as any);
    }
    return { status: 'aborted' };
  }
}

