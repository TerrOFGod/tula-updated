import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';

@Injectable()
export class CommandExecutor {
  execute(cmd: string, cwd?: string): Promise<string> {
    return new Promise((resolve, reject) => {
      exec(cmd, { cwd }, (error, stdout, stderr) => {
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
