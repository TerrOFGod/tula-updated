import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { OptimizationQueue } from '../domain/optimization-queue.interface';

@Injectable()
export class BullMQOptimizationQueue implements OptimizationQueue {
  constructor(@InjectQueue('balance') private readonly balanceQueue: Queue) {}

  async add(name: string, config: any): Promise<{ id: string }> {
    const job = await this.balanceQueue.add(name, config, {
      removeOnComplete: { age: 3600, count: 100 },
      removeOnFail: { age: 86400, count: 200 },
    });
    return { id: job.id as string };
  }

  async getStatus(id: string): Promise<any> {
    return this.balanceQueue.getJob(id);
  }
}
