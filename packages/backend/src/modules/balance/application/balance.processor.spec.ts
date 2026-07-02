import { Test, TestingModule } from '@nestjs/testing';
import { BalanceProcessor } from './balance.processor';
import { OptimizerService } from './optimizer.service';
import { AbortService } from './abort.service';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';

describe('BalanceProcessor Cancellation', () => {
  let processor: BalanceProcessor;
  let optimizerService: OptimizerService;
  let abortService: AbortService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BalanceProcessor,
        {
          provide: OptimizerService,
          useValue: {
            optimize: jest.fn(),
          },
        },
        {
          provide: AbortService,
          useValue: {
            clearAbort: jest.fn(),
            getAbortSignal: jest.fn(),
          },
        },
      ],
    }).compile();

    processor = module.get<BalanceProcessor>(BalanceProcessor);
    optimizerService = module.get<OptimizerService>(OptimizerService);
    abortService = module.get<AbortService>(AbortService);
  });

  it('should abort job if abort signal is triggered', async () => {
    const mockJob = {
      id: 'job-1',
      data: { nodes: [], edges: [], parameters: [], targets: [] },
      updateProgress: jest.fn(),
    } as unknown as Job;

    const abortError = new Error('Aborted');
    jest.spyOn(optimizerService, 'optimize').mockRejectedValue(abortError);

    await expect(processor.process(mockJob)).rejects.toThrow('Aborted');
    expect(abortService.clearAbort).toHaveBeenCalledWith('job-1');
  });
});
