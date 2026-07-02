import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class TemporaryFileService {
  private readonly logger = new Logger(TemporaryFileService.name);

  createTempDir(prefix: string): string {
    const tempDir = path.join(os.tmpdir(), prefix);
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    return tempDir;
  }

  writeFile(dirPath: string, filename: string, content: string): string {
    const filePath = path.join(dirPath, filename);
    fs.writeFileSync(filePath, content, 'utf8');
    return filePath;
  }

  safeDelete(filePath: string) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {
      this.logger.warn(`Failed to delete temporary file: ${filePath}`);
    }
  }
}
