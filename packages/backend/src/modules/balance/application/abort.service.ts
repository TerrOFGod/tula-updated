import { Injectable } from '@nestjs/common';
import { AbortRepository } from '../infrastructure/abort.repository';

@Injectable()
export class AbortService {
  constructor(private readonly abortRepository: AbortRepository) {}

  async markAsAborted(jobId: string): Promise<void> {
    await this.abortRepository.setAbortKey(jobId, 86400);
  }

  async isAborted(jobId: string): Promise<boolean> {
    return this.abortRepository.isAborted(jobId);
  }

  async clearAbort(jobId: string): Promise<void> {
    await this.abortRepository.clearAbortKey(jobId);
  }
}
