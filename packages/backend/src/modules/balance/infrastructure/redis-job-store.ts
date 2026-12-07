import { Injectable, Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_TOKEN } from '../../../core/redis/redis.provider';

@Injectable()
export class RedisJobStore {
  constructor(@Inject(REDIS_TOKEN) private readonly redisClient: Redis) {}

  getClient(): Redis {
    return this.redisClient;
  }
}
