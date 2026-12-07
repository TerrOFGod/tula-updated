import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class TemporaryFileService {
  private readonly logger = new Logger(TemporaryFileService.name);

  async createTempDir(prefix: string): Promise<string> {
    const tempDir = path.join(os.tmpdir(), prefix);
    await fs.mkdir(tempDir, { recursive: true });
    return tempDir;
  }

  async createUniqueTempDir(prefix: string): Promise<string> {
    return fs.mkdtemp(path.join(os.tmpdir(), prefix));
  }

  async writeFile(dirPath: string, filename: string, content: string): Promise<string> {
    const filePath = path.join(dirPath, filename);
    await fs.writeFile(filePath, content, 'utf8');
    return filePath;
  }

  async safeDelete(filePath: string): Promise<void> {
    try {
      await fs.rm(filePath, { force: true });
    } catch {
      this.logger.warn(`Failed to delete temporary file: ${filePath}`);
    }
  }

  async removeDir(dirPath: string): Promise<void> {
    try {
      await fs.rm(dirPath, { recursive: true, force: true });
    } catch {
      this.logger.warn(`Failed to delete temporary directory: ${dirPath}`);
    }
  }
}
