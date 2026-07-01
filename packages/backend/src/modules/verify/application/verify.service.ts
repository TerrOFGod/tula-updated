import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { dispatchVerification, VerificationResult } from '@tula/verification-engine';
import { Node, Edge } from '@xyflow/react';
import { CliRunnerService } from '../infrastructure/cli-runner.service';

@Injectable()
export class VerifyService {
  constructor(private readonly cliRunner: CliRunnerService) {}
  /**
   * Verifies a temporal logic formula on the graph using SPIN or NuSMV.
   * Throws an HttpException if the CLI checker fails.
   *
   * @param nodes Graph nodes
   * @param edges Graph edges
   * @param formula Temporal logic formula string
   */
  async verify(nodes: Node[], edges: Edge[], formula: string): Promise<VerificationResult & { cliExecuted: boolean }> {
    const result = dispatchVerification(nodes, edges, formula);

    let cliExecuted = false;
    let satisfied = result.satisfied;
    let message = result.message;
    let counterexampleNodes = result.counterexampleNodes || [];
    let counterexampleEdges = result.counterexampleEdges || [];

    if (result.tool === 'NuSMV (CTL)') {
      const execResult = await this.cliRunner.runNuSMV(result.code);
      cliExecuted = true;
      satisfied = execResult.satisfied;
      message = execResult.message;
      
      if (!satisfied) {
        const lines = execResult.output.split('\n');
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
    } 
    else if (result.tool === 'SPIN (LTL)') {
      const execResult = await this.cliRunner.runSpin(result.code);
      cliExecuted = true;
      satisfied = execResult.satisfied;
      message = execResult.message;
    }

    return {
      ...result,
      satisfied,
      message,
      counterexampleNodes,
      counterexampleEdges,
      cliExecuted,
    };
  }
}
