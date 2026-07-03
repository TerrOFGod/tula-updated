import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { VerifyUseCase } from '../application/verify.use-case';
import { VerificationRequestDto } from './dto/verify.dto';
import { JwtAuthGuard } from '../../auth/api/jwt-auth.guard';
import { DomainException } from '../../../core/exceptions/domain.exception';
import { GraphMapper } from '../../graphs/application/graph.mapper';

@ApiTags('Verification')
@UseGuards(JwtAuthGuard)
@Controller('verify')
export class VerifyController {
  constructor(
    private readonly verifyUseCase: VerifyUseCase
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify temporal logic formula on graph state' })
  @ApiResponse({ status: 200, description: 'Performs verification checks and returns results.' })
  async verify(@Body() body: VerificationRequestDto) {
    const nodes = GraphMapper.toDomainNodes(body.nodes);
    const edges = GraphMapper.toDomainEdges(body.edges);
    const result = await this.verifyUseCase.execute(nodes, edges, body.formulas || (body.formula ? [body.formula] : []));
    if (result.isFailure) {
      throw new DomainException(result.error as any);
    }
    return result.getValue();
  }
}
