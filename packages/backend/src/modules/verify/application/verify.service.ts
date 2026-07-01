import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { dispatchVerification, VerificationResult } from '@tula/verification-engine';
import { Node, Edge } from '@xyflow/react';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class VerifyService {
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

    const tempDir = path.join(os.tmpdir(), 'tula-verify');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    let cliExecuted = false;
    let satisfied = result.satisfied;
    let message = result.message;
    let counterexampleNodes = result.counterexampleNodes || [];
    let counterexampleEdges = result.counterexampleEdges || [];

    if (result.tool === 'NuSMV (CTL)') {
      const smvFilePath = path.join(tempDir, `model_${Date.now()}.smv`);
      fs.writeFileSync(smvFilePath, result.code, 'utf8');

      try {
        console.log(`[Verifier] Attempting execution: NuSMV "${smvFilePath}"`);
        const output = await this.runCommand(`NuSMV "${smvFilePath}"`);
        cliExecuted = true;
        
        if (output.includes('is true')) {
          satisfied = true;
          message = 'Property verified successfully with NuSMV (CTL).';
          counterexampleNodes = [];
          counterexampleEdges = [];
        } else if (output.includes('is false')) {
          satisfied = false;
          message = 'Property violated (Violation) according to NuSMV.';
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
              if (targetNode) {
                traceNodes.add(targetNode.id);
              }
            }
          }
          if (traceNodes.size > 0) {
            counterexampleNodes = Array.from(traceNodes);
          }
        }
      } catch (err: unknown) {
        const errorObj = err as Record<string, unknown>;
        throw new HttpException(
          {
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            error: 'NuSMV CLI Execution Failed',
            message: errorObj?.message || 'Unknown error',
            stdout: errorObj?.stdout || '',
            stderr: errorObj?.stderr || '',
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      } finally {
        this.safeDelete(smvFilePath);
      }
    } 
    else if (result.tool === 'SPIN (LTL)') {
      const pmlFilePath = path.join(tempDir, `model_${Date.now()}.pml`);
      fs.writeFileSync(pmlFilePath, result.code, 'utf8');

      try {
        console.log(`[Verifier] Attempting execution: spin -a "${pmlFilePath}"`);
        await this.runCommand(`spin -a "${pmlFilePath}"`, tempDir);
        const gccCmd = os.platform() === 'win32' ? 'gcc -o pan.exe pan.c' : 'gcc -o pan pan.c';
        await this.runCommand(gccCmd, tempDir);
        const panCmd = os.platform() === 'win32' ? 'pan.exe -a' : './pan -a';
        const panOutput = await this.runCommand(panCmd, tempDir);
        cliExecuted = true;

        if (panOutput.includes('errors: 0')) {
          satisfied = true;
          message = 'Property verified successfully with SPIN (LTL).';
          counterexampleNodes = [];
          counterexampleEdges = [];
        } else {
          satisfied = false;
          message = 'Property violated (Violation) according to SPIN. Counterexample detected.';
        }
      } catch (err: unknown) {
        const errorObj = err as Record<string, unknown>;
        throw new HttpException(
          {
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            error: 'SPIN CLI Execution Failed',
            message: errorObj?.message || 'Unknown error',
            stdout: errorObj?.stdout || '',
            stderr: errorObj?.stderr || '',
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      } finally {
        this.safeDelete(pmlFilePath);
        this.safeDelete(path.join(tempDir, 'pan.c'));
        this.safeDelete(path.join(tempDir, 'pan.h'));
        this.safeDelete(path.join(tempDir, 'pan.exe'));
        this.safeDelete(path.join(tempDir, 'pan'));
      }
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

  private runCommand(cmd: string, cwd?: string): Promise<string> {
    return new Promise((resolve, reject) => {
      exec(cmd, { cwd }, (error, stdout, stderr) => {
        if (error) {
          // Attach stdout/stderr fields to the error object so they can be parsed
          (error as any).stdout = stdout;
          (error as any).stderr = stderr;
          reject(error);
        } else {
          resolve(stdout + '\n' + stderr);
        }
      });
    });
  }

  private safeDelete(filePath: string) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {
      // ignore
    }
  }
}
