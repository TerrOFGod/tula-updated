import { Global, Module, OnModuleDestroy, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { RedisProvider, REDIS_TOKEN } from './redis.provider';

@Global()
@Module({
  providers: [RedisProvider],
  exports: [RedisProvider, REDIS_TOKEN],
})
export class RedisModule implements OnModuleDestroy {
  constructor(@Inject(REDIS_TOKEN) private readonly redis: Redis) {}

  onModuleDestroy() {
    this.redis.disconnect();
  }
}
