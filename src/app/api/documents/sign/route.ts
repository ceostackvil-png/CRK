import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, isStaffRole } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { createExpiringDownloadToken } from '@/lib/storage';
import { recordAuditLog } from '@/lib/audit';

const signSchema = z.object({
  documentId: z.string().min(1),
  versionNumber: z.number().int().positive().optional(),
});

export async function POST(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = signSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const doc = await prisma.document.findUnique({
    where: { id: parsed.data.documentId },
    include: { case: { include: { client: true } } },
  });

  if (!doc) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  const staff = isStaffRole(current.user.role);
  if (!staff) {
    if (doc.case.client.userId !== current.user.id || !doc.isClientVisible) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  const versionNumber = parsed.data.versionNumber ?? doc.currentVersion;
  const signed = await createExpiringDownloadToken({
    documentId: doc.id,
    versionNumber,
    userId: current.user.id,
    ttlSeconds: 300,
  });

  await recordAuditLog({
    actorId: current.user.id,
    action: 'DOCUMENT_SIGNED_URL_ISSUED',
    resourceType: 'DOCUMENT',
    resourceId: doc.id,
    details: { versionNumber, expiresAt: signed.expiresAt.toISOString() },
  });

  return NextResponse.json({
    url: signed.url,
    expiresAt: signed.expiresAt.toISOString(),
  });
}
