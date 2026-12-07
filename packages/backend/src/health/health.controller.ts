import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, MemoryHealthIndicator } from '@nestjs/terminus';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private memory: MemoryHealthIndicator,
  ) {}

  /**
   * Performs backend health check.
   */
  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Check health status of backend service' })
  check() {
    const heapLimitMb = Number(process.env.HEALTH_HEAP_LIMIT_MB || 300);
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', heapLimitMb * 1024 * 1024),
    ]);
  }
}
