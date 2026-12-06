import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { encryptText, decryptText } from './crypto';

const isS3Configured = Boolean(
  process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY
);

function getS3Client(): S3Client | null {
  if (!isS3Configured) return null;
  return new S3Client({
    region: process.env.S3_REGION || 'ap-south-1',
    endpoint: process.env.S3_ENDPOINT || undefined,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
    },
    forcePathStyle: Boolean(process.env.S3_ENDPOINT),
  });
}

function getLocalVaultRoot(): string {
  return path.resolve(process.cwd(), process.env.LOCAL_VAULT_DIR || './storage/private-vault');
}

export async function storePrivateDocument(params: {
  caseId: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ storageKey: string; checksumSha256: string; fileSize: number }> {
  const safeName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageKey = `cases/${params.caseId}/${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeName}`;
  const checksumSha256 = crypto.createHash('sha256').update(params.buffer).digest('hex');

  const s3 = getS3Client();
  if (s3) {
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: storageKey,
        Body: params.buffer,
        ContentType: params.mimeType,
        ServerSideEncryption: 'AES256',
      })
    );
  } else {
    const root = getLocalVaultRoot();
    const targetPath = path.join(root, storageKey);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, params.buffer);
  }

  return { storageKey, checksumSha256, fileSize: params.buffer.length };
}

export async function readPrivateDocument(storageKey: string): Promise<Buffer> {
  const s3 = getS3Client();
  if (s3) {
    const res = await s3.send(
      new GetObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: storageKey,
      })
    );
    const chunks: Uint8Array[] = [];
    for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }

  const root = getLocalVaultRoot();
  const resolved = path.resolve(root, storageKey);
  if (!resolved.startsWith(root)) {
    throw new Error('Invalid storage key');
  }
  return fs.readFile(resolved);
}

export async function createExpiringDownloadToken(params: {
  documentId: string;
  versionNumber: number;
  userId: string;
  ttlSeconds?: number;
}): Promise<{ url: string; expiresAt: Date }> {
  const ttl = params.ttlSeconds ?? 300;
  const expiresAt = new Date(Date.now() + ttl * 1000);
  const s3 = getS3Client();
  if (s3) {
    // Also supports S3 presigned URLs if direct bucket access is desired;
    // routing through /api/documents/download enforces RBAC + AuditLog on every fetch.
  }
  const payload = JSON.stringify({
    documentId: params.documentId,
    versionNumber: params.versionNumber,
    userId: params.userId,
    exp: expiresAt.getTime(),
  });
  const sig = encodeURIComponent(encryptText(payload));
  return {
    url: `/api/documents/download?token=${sig}`,
    expiresAt,
  };
}

export async function createS3PresignedUrlIfConfigured(storageKey: string, ttlSeconds = 300) {
  const s3 = getS3Client();
  if (!s3) return null;
  return getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: process.env.S3_BUCKET!,
      Key: storageKey,
    }),
    { expiresIn: ttlSeconds }
  );
}

export function verifyExpiringDownloadToken(token: string): {
  documentId: string;
  versionNumber: number;
  userId: string;
  exp: number;
} {
  const raw = decryptText(decodeURIComponent(token));
  const parsed = JSON.parse(raw) as {
    documentId: string;
    versionNumber: number;
    userId: string;
    exp: number;
  };
  if (Date.now() > parsed.exp) {
    throw new Error('Signed download URL has expired');
  }
  return parsed;
}
