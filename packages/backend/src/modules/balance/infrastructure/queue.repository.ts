import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, Job } from 'bullmq';

@Injectable()
export class QueueRepository {
  constructor(@InjectQueue('balance') private readonly balanceQueue: Queue) {}

  async addJob<T>(name: string, data: T): Promise<Job> {
    return this.balanceQueue.add(name, data);
  }

  async getJob(jobId: string): Promise<Job | undefined> {
    return this.balanceQueue.getJob(jobId);
  }
}
