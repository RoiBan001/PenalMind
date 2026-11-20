import { randomUUID } from 'crypto';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService implements OnModuleInit {
  private client!: S3Client;
  // Firma las URLs de descarga con el host que ve el navegador, no el interno.
  private clienteFirmas!: S3Client;
  private bucket!: string;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    this.bucket = this.configService.get<string>(
      'MINIO_BUCKET',
      'penalmind-documentos',
    );
    const crearCliente = (endpoint: string) =>
      new S3Client({
        endpoint,
        region: 'us-east-1',
        credentials: {
          accessKeyId: this.configService.getOrThrow<string>('MINIO_ROOT_USER'),
          secretAccessKey: this.configService.getOrThrow<string>(
            'MINIO_ROOT_PASSWORD',
          ),
        },
        forcePathStyle: true,
      });
    const endpoint = this.configService.getOrThrow<string>('MINIO_ENDPOINT');
    this.client = crearCliente(endpoint);
    this.clienteFirmas = crearCliente(
      this.configService.get<string>('MINIO_PUBLIC_ENDPOINT') ?? endpoint,
    );

    try {
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
    } catch (error) {
      const code =
        (error as { Code?: string; name?: string })?.Code ??
        (error as { Code?: string; name?: string })?.name;
      if (code !== 'BucketAlreadyOwnedByYou' && code !== 'BucketAlreadyExists') {
        throw error;
      }
    }
  }

  async upload(
    buffer: Buffer,
    mimeType: string,
    keyPrefix: string,
  ): Promise<string> {
    const key = `${keyPrefix}/${randomUUID()}`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
      }),
    );
    return key;
  }

  getDownloadUrl(key: string, expiresInSeconds = 300): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.clienteFirmas, command, {
      expiresIn: expiresInSeconds,
    });
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }
}
