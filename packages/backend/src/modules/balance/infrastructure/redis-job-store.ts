import { Injectable, OnModuleDestroy, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_TOKEN } from '../../../core/redis/redis.provider';

@Injectable()
export class RedisJobStore implements OnModuleDestroy {
  constructor(@Inject(REDIS_TOKEN) private readonly redisClient: Redis) {}

  getClient(): Redis {
    return this.redisClient;
  }

  onModuleDestroy() {
    this.redisClient.disconnect();
  }
}
