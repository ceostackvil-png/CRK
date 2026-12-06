import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const guard = await requireRole(['SUPER_ADMIN', 'ADVOCATE', 'LEGAL_STAFF', 'CONTENT_EDITOR']);
  if (guard.error || !guard.current) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const [
    config,
    advocates,
    practiceAreas,
    articles,
    resources,
    clients,
    cases,
    hearings,
    documents,
    users,
    auditLogs,
  ] = await Promise.all([
    prisma.chambersConfig.findUnique({ where: { id: 'default' } }),
    prisma.advocate.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.practiceArea.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.legalArticle.findMany({ orderBy: { updatedAt: 'desc' } }),
    prisma.legalResource.findMany({ orderBy: { displayOrder: 'asc' } }),
    prisma.clientProfile.findMany({
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    }),
    prisma.case.findMany({
      include: {
        client: { include: { user: { select: { name: true, email: true } } } },
        assignedAdvocate: { select: { id: true, fullNameEn: true } },
        updates: { orderBy: { updateDate: 'desc' } },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.hearing.findMany({
      include: { case: { select: { caseReference: true, caseTitle: true } } },
      orderBy: { hearingDate: 'asc' },
    }),
    prisma.document.findMany({
      include: { case: { select: { caseReference: true } }, versions: true },
      orderBy: { createdAt: 'desc' },
    }),
    guard.current.user.role === 'SUPER_ADMIN'
      ? prisma.user.findMany({
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
            mfaEnabled: true,
            lastLoginAt: true,
          },
          orderBy: { createdAt: 'asc' },
        })
      : Promise.resolve([]),
    prisma.auditLog.findMany({
      take: 40,
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { email: true, role: true } } },
    }),
  ]);

  return NextResponse.json({
    role: guard.current.user.role,
    config,
    advocates,
    practiceAreas,
    articles,
    resources,
    clients,
    cases,
    hearings,
    documents,
    users,
    auditLogs,
  });
}
