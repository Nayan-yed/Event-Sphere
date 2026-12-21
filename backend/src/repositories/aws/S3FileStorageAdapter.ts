import { IFileStorageAdapter, StoredFileResult } from '../interfaces.js';

/**
 * Amazon S3 File Storage Adapter (Ready for @aws-sdk/client-s3 wiring).
 *
 * Local development uses LocalFileStorageAdapter (FILE_STORAGE_PROVIDER=local).
 * To activate S3 in AWS:
 *   1. Install @aws-sdk/client-s3
 *   2. Set FILE_STORAGE_PROVIDER=s3, AWS_REGION, and S3_BUCKET_NAME
 *   3. Attach an IAM role with s3:PutObject and s3:DeleteObject permissions
 */
export class S3FileStorageAdapter implements IFileStorageAdapter {
  constructor(
    private readonly config: {
      region: string;
      bucketName: string;
    },
  ) {}

  async savePoster(_params: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
  }): Promise<StoredFileResult> {
    throw new Error(
      `S3FileStorageAdapter.savePoster is a prepared AWS adapter (bucket=${this.config.bucketName}, region=${this.config.region}). ` +
        `Use FILE_STORAGE_PROVIDER=local for local runs.`,
    );
  }

  async deletePoster(_key: string): Promise<void> {
    throw new Error(
      `S3FileStorageAdapter.deletePoster is a prepared AWS adapter (bucket=${this.config.bucketName}, region=${this.config.region}).`,
    );
  }
}
