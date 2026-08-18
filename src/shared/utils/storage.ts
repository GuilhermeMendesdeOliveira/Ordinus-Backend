import { env } from '../../config/env.js';
import { logger } from './logger.js';

interface UploadResult {
  key: string;
  url: string;
  size: number;
}

interface SignedUrlResult {
  url: string;
  expiresAt: Date;
}

class StorageService {
  private client: any = null;
  private bucket: string;
  private provider: 's3' | 'r2';

  constructor() {
    this.provider = env.STORAGE_PROVIDER;
    this.bucket = env.AWS_BUCKET_NAME;
  }

  private async getClient() {
    if (this.client) {
      return this.client;
    }

    try {
      const { S3Client } = await import('@aws-sdk/client-s3');

      const config: any = {
        region: env.AWS_REGION,
        credentials: {
          accessKeyId: env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY || '',
        },
      };

      if (this.provider === 'r2' && env.AWS_ENDPOINT) {
        config.endpoint = env.AWS_ENDPOINT;
        config.forcePathStyle = true;
      }

      this.client = new S3Client(config);
      return this.client;
    } catch (error) {
      logger.error({ error }, 'Failed to initialize S3/R2 client');
      throw error;
    }
  }

  async getUploadUrl(key: string, contentType: string, expiresIn = 300): Promise<SignedUrlResult> {
    try {
      const client = await this.getClient();
      const { PutObjectCommand } = await import('@aws-sdk/client-s3');
      const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');

      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType,
      });

      const url = await getSignedUrl(client, command, { expiresIn });
      const expiresAt = new Date(Date.now() + expiresIn * 1000);

      return { url, expiresAt };
    } catch (error) {
      logger.error({ error, key }, 'Failed to generate upload URL');
      throw error;
    }
  }

  async getDownloadUrl(key: string, expiresIn = 900): Promise<SignedUrlResult> {
    try {
      const client = await this.getClient();
      const { GetObjectCommand } = await import('@aws-sdk/client-s3');
      const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');

      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const url = await getSignedUrl(client, command, { expiresIn });
      const expiresAt = new Date(Date.now() + expiresIn * 1000);

      return { url, expiresAt };
    } catch (error) {
      logger.error({ error, key }, 'Failed to generate download URL');
      throw error;
    }
  }

  async delete(key: string): Promise<boolean> {
    try {
      const client = await this.getClient();
      const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');

      await client.send(new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }));

      logger.info({ key }, 'File deleted from storage');
      return true;
    } catch (error) {
      logger.error({ error, key }, 'Failed to delete file');
      return false;
    }
  }

  generateKey(category: string, entityId: string, fileName: string): string {
    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    return `${category}/${entityId}/${timestamp}_${sanitizedFileName}`;
  }
}

export const storageService = new StorageService();
