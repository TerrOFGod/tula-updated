import { Body, Controller, HttpCode, HttpStatus, Post, Inject, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { VerifyService } from '../application/verify.service';
import { VerifyDto } from './dto/verify.dto';
import { JwtAuthGuard } from '../../auth/api/jwt-auth.guard';

@ApiTags('Verification')
@UseGuards(JwtAuthGuard)
@Controller('verify')
export class VerifyController {
  constructor(
    @Inject(VerifyService)
    private readonly verifyService: VerifyService
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify temporal logic formula on graph state' })
  @ApiResponse({ status: 200, description: 'Performs verification checks and returns results.' })
  verify(@Body() body: VerifyDto) {
    return this.verifyService.verify(body.nodes as any, body.edges as any, body.formula);
  }
}
