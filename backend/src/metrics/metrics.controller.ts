import { Controller, Get, Res } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import * as client from 'prom-client';
import { Response } from 'express';

@ApiTags('Metrics')
@Controller('metrics')
export class MetricsController {
  constructor() {
    // Avoid collecting metrics multiple times if the constructor runs again
    client.register.clear();
    client.collectDefaultMetrics();
  }

  /**
   * Returns current Prometheus process metrics.
   */
  @Get()
  @ApiOperation({ summary: 'Get Prometheus metrics' })
  async getMetrics(@Res() res: Response) {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
  }
}
