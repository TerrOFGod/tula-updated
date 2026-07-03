import { Injectable } from '@nestjs/common';
import { Node, Edge } from '@xyflow/react';
import { VerificationDispatcher } from './verification.dispatcher';
import { Result } from '../../../core/domain/result';
import { ValidationError } from '../../../core/domain/errors';

@Injectable()
export class VerifyUseCase {
  constructor(private readonly dispatcher: VerificationDispatcher) {}

  async execute(nodes: Node[], edges: Edge[], formulas: string[]): Promise<Result<any>> {
    if (!formulas || formulas.length === 0) {
      return Result.fail(new ValidationError('Formula cannot be empty'));
    }
    return this.dispatcher.dispatch(nodes, edges, formulas);
  }
}
