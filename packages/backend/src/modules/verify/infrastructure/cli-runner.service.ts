import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

export interface VerifyExecutionResult {
  satisfied: boolean;
  message: string;
  output: string;
}

@Injectable()
export class CliRunnerService {
  async runNuSMV(code: string): Promise<VerifyExecutionResult> {
    const tempDir = path.join(os.tmpdir(), 'tula-verify');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
    const smvFilePath = path.join(tempDir, `model_${Date.now()}.smv`);
    fs.writeFileSync(smvFilePath, code, 'utf8');

    try {
      const output = await this.executeCommand(`NuSMV "${smvFilePath}"`);
      let satisfied = false;
      let message = '';
      if (output.includes('is true')) {
        satisfied = true;
        message = 'Property verified successfully with NuSMV (CTL).';
      } else if (output.includes('is false')) {
        satisfied = false;
        message = 'Property violated (Violation) according to NuSMV.';
      }
      return { satisfied, message, output };
    } catch (err: unknown) {
      this.handleError('NuSMV CLI Execution Failed', err);
      throw err; // unreachable
    } finally {
      this.safeDelete(smvFilePath);
    }
  }

  async runSpin(code: string): Promise<VerifyExecutionResult> {
    const tempDir = path.join(os.tmpdir(), 'tula-verify');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
    const pmlFilePath = path.join(tempDir, `model_${Date.now()}.pml`);
    fs.writeFileSync(pmlFilePath, code, 'utf8');

    try {
      await this.executeCommand(`spin -a "${pmlFilePath}"`, tempDir);
      const gccCmd = os.platform() === 'win32' ? 'gcc -o pan.exe pan.c' : 'gcc -o pan pan.c';
      await this.executeCommand(gccCmd, tempDir);
      const panCmd = os.platform() === 'win32' ? 'pan.exe -a' : './pan -a';
      const panOutput = await this.executeCommand(panCmd, tempDir);

      let satisfied = false;
      let message = '';
      if (panOutput.includes('errors: 0')) {
        satisfied = true;
        message = 'Property verified successfully with SPIN (LTL).';
      } else {
        satisfied = false;
        message = 'Property violated (Violation) according to SPIN. Counterexample detected.';
      }
      return { satisfied, message, output: panOutput };
    } catch (err: unknown) {
      this.handleError('SPIN CLI Execution Failed', err);
      throw err; // unreachable
    } finally {
      this.safeDelete(pmlFilePath);
      this.safeDelete(path.join(tempDir, 'pan.c'));
      this.safeDelete(path.join(tempDir, 'pan.h'));
      this.safeDelete(path.join(tempDir, 'pan.exe'));
      this.safeDelete(path.join(tempDir, 'pan'));
    }
  }

  private executeCommand(cmd: string, cwd?: string): Promise<string> {
    return new Promise((resolve, reject) => {
      exec(cmd, { cwd }, (error, stdout, stderr) => {
        if (error) {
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

  private handleError(errorContext: string, err: unknown) {
    const errorObj = err as Record<string, unknown>;
    throw new HttpException(
      {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: errorContext,
        message: errorObj?.message || 'Unknown error',
        stdout: errorObj?.stdout || '',
        stderr: errorObj?.stderr || '',
      },
      HttpStatus.INTERNAL_SERVER_ERROR
    );
  }
}
