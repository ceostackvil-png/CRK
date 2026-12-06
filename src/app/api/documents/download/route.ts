import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, isStaffRole } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { readPrivateDocument, verifyExpiringDownloadToken } from '@/lib/storage';
import { recordAuditLog } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = req.nextUrl.searchParams.get('token');
  const preview = req.nextUrl.searchParams.get('preview') === '1';
  if (!token) {
    return NextResponse.json({ error: 'Missing signed token' }, { status: 400 });
  }

  try {
    const payload = verifyExpiringDownloadToken(token);
    if (payload.userId !== current.user.id) {
      return NextResponse.json({ error: 'Token bound to another session' }, { status: 403 });
    }

    const doc = await prisma.document.findUnique({
      where: { id: payload.documentId },
      include: {
        case: { include: { client: true } },
        versions: { where: { versionNumber: payload.versionNumber } },
      },
    });

    if (!doc || !doc.versions[0]) {
      return NextResponse.json({ error: 'Document version not found' }, { status: 404 });
    }

    const staff = isStaffRole(current.user.role);
    if (!staff && (doc.case.client.userId !== current.user.id || !doc.isClientVisible)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const bytes = await readPrivateDocument(doc.versions[0].storageKey);

    await recordAuditLog({
      actorId: current.user.id,
      action: preview ? 'DOCUMENT_PREVIEWED' : 'DOCUMENT_DOWNLOADED',
      resourceType: 'DOCUMENT',
      resourceId: doc.id,
      details: { versionNumber: payload.versionNumber },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    const disposition = preview ? 'inline' : 'attachment';
    const safeTitle = doc.title.replace(/["\r\n]/g, '');

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': doc.mimeType || 'application/octet-stream',
        'Content-Disposition': `${disposition}; filename="${safeTitle}"`,
        'Cache-Control': 'no-store, private',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  } catch (err) {
    console.error('[download-error]', err);
    return NextResponse.json({ error: 'Invalid or expired download link' }, { status: 403 });
  }
}
