import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { IFileStorageAdapter, StoredFileResult } from '../interfaces.js';

export class LocalFileStorageAdapter implements IFileStorageAdapter {
  constructor(private readonly uploadDir: string) {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async savePoster(params: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
  }): Promise<StoredFileResult> {
    const ext = path.extname(params.originalName || '').toLowerCase() || '.png';
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext) ? ext : '.png';
    const key = `poster-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`;
    const fullPath = path.join(this.uploadDir, key);

    await fs.promises.writeFile(fullPath, params.buffer);

    return {
      key,
      url: `/uploads/${key}`,
      provider: 'local',
    };
  }

  async deletePoster(key: string): Promise<void> {
    const safeName = path.basename(key);
    const fullPath = path.join(this.uploadDir, safeName);
    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
    }
  }
}
