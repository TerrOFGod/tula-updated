import { Injectable } from '@nestjs/common';
import { RedisJobStore } from './redis-job-store';

@Injectable()
export class AbortRepository {
  constructor(private readonly redisJobStore: RedisJobStore) {}

  async setAbortKey(jobId: string, ttlSeconds: number = 86400): Promise<void> {
    await this.redisJobStore.getClient().set(`abort:${jobId}`, '1', 'EX', ttlSeconds);
  }

  async isAborted(jobId: string): Promise<boolean> {
    const isAborted = await this.redisJobStore.getClient().get(`abort:${jobId}`);
    return isAborted === '1';
  }

  async clearAbortKey(jobId: string): Promise<void> {
    await this.redisJobStore.getClient().del(`abort:${jobId}`);
  }
}
