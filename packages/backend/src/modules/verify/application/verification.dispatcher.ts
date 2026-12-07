import { Injectable } from '@nestjs/common';
import { dispatchVerification } from '@tula/verification-engine';
import { Node, Edge } from '@xyflow/react';
import { NuSMVExecutor } from '../infrastructure/nusmv.executor';
import { SpinExecutor } from '../infrastructure/spin.executor';
import { PrismExecutor } from '../infrastructure/prism.executor';
import { Result } from '../../../core/domain/result';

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
        const nodeIdByNormalizedName = new Map<string, string>();
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const name = n.data?.name || n.data?.label || n.id;
          const normalized = String(name).replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
          if (!nodeIdByNormalizedName.has(normalized)) {
            nodeIdByNormalizedName.set(normalized, n.id);
          }
        }
        const lines = output.split('\n');
        const traceNodes = new Set<string>();
        const varRe = /([a-zA-Z0-9_]+)\s*=\s*([0-9]+)/;
        for (let i = 0; i < lines.length; i++) {
          const match = lines[i].match(varRe);
          if (match) {
            const targetId = nodeIdByNormalizedName.get(match[1].toLowerCase());
            if (targetId) traceNodes.add(targetId);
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
         // PRISM executes multiple formulas from a props file.
         // We must normalize pool names/IDs in all formulas to match the transpiled variables.
         const nodeMap = new Map<string, Node>(nodes.map((n) => [n.id, n]));
         const nameMap = new Map<string, string>();
         const usedNames = new Set<string>();
         const cleanName = (id: string) => {
           const cached = nameMap.get(id);
           if (cached !== undefined) return cached;
           const node = nodeMap.get(id);
           let rawName = node?.data?.name;
           if (!rawName || String(rawName).trim() === "") {
              rawName = node?.data?.label || id;
           }
           let name = String(rawName).replace(/[^a-zA-Z0-9_]/g, "_");
           if (/^[0-9]/.test(name)) {
             name = "v_" + name;
           }
           let finalName = name;
           let counter = 1;
           while (usedNames.has(finalName)) {
              finalName = `${name}_${counter}`;
              counter++;
           }
           nameMap.set(id, finalName);
           usedNames.add(finalName);
           return finalName;
         };

         const pools = nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool");
         const poolReplacements = pools.map((pool) => ({
           id: pool.id,
           safeName: cleanName(pool.id),
           nameRegex: pool.data?.name ? new RegExp(`\\b${pool.data.name}\\b`, "g") : null,
         }));
         const cleanedFormulas = formulas.map((formula) => {
           let cleanFormula = formula;
           for (let i = 0; i < poolReplacements.length; i++) {
             const { id, safeName, nameRegex } = poolReplacements[i];
             cleanFormula = cleanFormula.split(id).join(safeName);
             if (nameRegex) {
               nameRegex.lastIndex = 0;
               cleanFormula = cleanFormula.replace(nameRegex, safeName);
             }
           }
           return cleanFormula;
         });

         const execResult = await this.prismExecutor.execute(dispatchResult.code, cleanedFormulas);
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
