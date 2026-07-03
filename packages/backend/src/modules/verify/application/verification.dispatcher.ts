import { Injectable } from '@nestjs/common';
import { dispatchVerification } from '@tula/verification-engine';
import { Node, Edge } from '@xyflow/react';
import { NuSMVExecutor } from '../infrastructure/nusmv.executor';
import { SpinExecutor } from '../infrastructure/spin.executor';
import { PrismExecutor } from '../infrastructure/prism.executor';
import { Result } from '../../../core/domain/result';
import { ExecutionFailedError } from '../../../core/domain/errors';

@Injectable()
export class VerificationDispatcher {
  constructor(
    private readonly nusmvExecutor: NuSMVExecutor,
    private readonly spinExecutor: SpinExecutor,
    private readonly prismExecutor: PrismExecutor,
  ) {}

  async dispatch(nodes: Node[], edges: Edge[], formulas: string[]): Promise<Result<any>> {
    const dispatchResult = dispatchVerification(nodes, edges, formulas[0] || "");

    let cliExecuted = false;
    let satisfied = dispatchResult.satisfied;
    let message = dispatchResult.message;
    let counterexampleNodes = dispatchResult.counterexampleNodes || [];
    let counterexampleEdges = dispatchResult.counterexampleEdges || [];

    let bulkResults: boolean[] | undefined;

    if (dispatchResult.tool === 'NuSMV (CTL)') {
      const execResult = await this.nusmvExecutor.execute(dispatchResult.code);
      if (execResult.isFailure) return Result.fail(execResult.error);
      
      const { satisfied: execSatisfied, message: execMessage, output } = execResult.getValue();
      cliExecuted = true;
      satisfied = execSatisfied;
      message = execMessage;

      if (!satisfied) {
        const lines = output.split('\n');
        const traceNodes = new Set<string>();
        for (const line of lines) {
          const match = line.match(/([a-zA-Z0-9_]+)\s*=\s*([0-9]+)/);
          if (match) {
            const varName = match[1];
            const targetNode = nodes.find(n => {
              const name = n.data?.name || n.data?.label || n.id;
              return String(name).replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase() === varName.toLowerCase();
            });
            if (targetNode) traceNodes.add(targetNode.id);
          }
        }
        if (traceNodes.size > 0) counterexampleNodes = Array.from(traceNodes);
      }
    } else if (dispatchResult.tool === 'SPIN (LTL)') {
      const execResult = await this.spinExecutor.execute(dispatchResult.code);
      if (execResult.isFailure) return Result.fail(execResult.error);

      const { satisfied: execSatisfied, message: execMessage } = execResult.getValue();
      cliExecuted = true;
      satisfied = execSatisfied;
      message = execMessage;
    } else {
      // Potentially PRISM or other tools
      // For now, if it requires an executor but isn't NuSMV or SPIN:
      if (dispatchResult.tool.includes('PRISM')) {
         const execResult = await this.prismExecutor.execute(dispatchResult.code, formulas);
         if (execResult.isFailure) return Result.fail(execResult.error);
         
         const { satisfied: execSatisfied, message: execMessage, bulkResults: br } = execResult.getValue();
         cliExecuted = true;
         satisfied = execSatisfied;
         message = execMessage;
         bulkResults = br;
      }
    }

    return Result.ok({
      ...dispatchResult,
      satisfied,
      message,
      counterexampleNodes,
      counterexampleEdges,
      cliExecuted,
      bulkResults,
    });
  }
}
