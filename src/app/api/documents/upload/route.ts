import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, isStaffRole } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { storePrivateDocument } from '@/lib/storage';
import { recordAuditLog } from '@/lib/audit';
import type { DocumentCategory } from '@prisma/client';

const ALLOWED_CATEGORIES: DocumentCategory[] = [
  'PLEADING',
  'ORDER',
  'EVIDENCE',
  'CORRESPONDENCE',
  'NOTICE',
  'CONTRACT',
  'OTHER',
];

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB

export async function POST(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const caseId = String(formData.get('caseId') || '');
    const titleInput = String(formData.get('title') || '').trim();
    const categoryRaw = String(formData.get('category') || 'OTHER') as DocumentCategory;
    const category = ALLOWED_CATEGORIES.includes(categoryRaw) ? categoryRaw : 'OTHER';
    const existingDocId = String(formData.get('documentId') || '').trim();
    const changeNote = String(formData.get('changeNote') || '').trim();

    if (!(file instanceof File) || !caseId) {
      return NextResponse.json({ error: 'File and caseId are required.' }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File size must be between 1 byte and 20 MB.' },
        { status: 400 }
      );
    }

    const caseRecord = await prisma.case.findUnique({
      where: { id: caseId },
      include: { client: true },
    });
    if (!caseRecord) {
      return NextResponse.json({ error: 'Case not found.' }, { status: 404 });
    }

    const staff = isStaffRole(current.user.role);
    if (!staff && caseRecord.client.userId !== current.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const { storageKey, checksumSha256, fileSize } = await storePrivateDocument({
      caseId,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      buffer,
    });

    if (existingDocId) {
      const existing = await prisma.document.findUnique({ where: { id: existingDocId } });
      if (!existing || existing.caseId !== caseId) {
        return NextResponse.json({ error: 'Target document not found.' }, { status: 404 });
      }
      const nextVersion = existing.currentVersion + 1;
      const updated = await prisma.document.update({
        where: { id: existing.id },
        data: {
          storageKey,
          mimeType: file.type || existing.mimeType,
          fileSize,
          currentVersion: nextVersion,
          versions: {
            create: {
              versionNumber: nextVersion,
              storageKey,
              fileSize,
              checksumSha256,
              uploadedById: current.user.id,
              changeNote: changeNote || `Version ${nextVersion} uploaded`,
            },
          },
        },
        include: { versions: true },
      });

      await recordAuditLog({
        actorId: current.user.id,
        action: 'DOCUMENT_VERSION_UPLOADED',
        resourceType: 'DOCUMENT',
        resourceId: updated.id,
        details: { caseId, versionNumber: nextVersion },
      });

      return NextResponse.json({ document: updated });
    }

    const created = await prisma.document.create({
      data: {
        caseId,
        uploadedById: current.user.id,
        title: titleInput || file.name,
        category,
        storageKey,
        mimeType: file.type || 'application/octet-stream',
        fileSize,
        currentVersion: 1,
        isClientVisible: true,
        versions: {
          create: {
            versionNumber: 1,
            storageKey,
            fileSize,
            checksumSha256,
            uploadedById: current.user.id,
            changeNote: changeNote || 'Initial upload',
          },
        },
      },
      include: { versions: true },
    });

    await recordAuditLog({
      actorId: current.user.id,
      action: 'DOCUMENT_UPLOADED',
      resourceType: 'DOCUMENT',
      resourceId: created.id,
      details: { caseId, category, fileSize },
    });

    return NextResponse.json({ document: created }, { status: 201 });
  } catch (err) {
    console.error('[document-upload-error]', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
