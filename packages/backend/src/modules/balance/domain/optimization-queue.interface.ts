export interface OptimizationQueue {
  add(name: string, config: any): Promise<{ id: string }>;
  getStatus(id: string): Promise<any>;
}

export const OPTIMIZATION_QUEUE = 'OPTIMIZATION_QUEUE';
