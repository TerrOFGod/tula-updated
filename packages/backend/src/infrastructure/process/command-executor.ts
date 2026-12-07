import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';

@Injectable()
export class CommandExecutor {
  execute(cmd: string, cwd?: string): Promise<string> {
    const timeout = Number(process.env.VERIFY_CMD_TIMEOUT_MS) || 120000;
    const maxBuffer = 10 * 1024 * 1024;
    return new Promise((resolve, reject) => {
      exec(cmd, { cwd, timeout, maxBuffer, killSignal: 'SIGKILL' }, (error, stdout, stderr) => {
        if (error) {
          const errMsg = `Command failed: ${error.message}\nSTDOUT: ${stdout}\nSTDERR: ${stderr}`;
          reject(new Error(errMsg));
        } else {
          resolve(stdout + '\n' + stderr);
        }
      });
    });
  }
}
