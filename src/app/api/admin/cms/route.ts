import { NextRequest, NextResponse } from 'next/server';
import { requireRole, hashPassword } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { recordAuditLog } from '@/lib/audit';
import type { PublicationStatus, CaseStatus, UserRole } from '@prisma/client';

const CAN_APPROVE_COMPLIANCE: UserRole[] = ['SUPER_ADMIN', 'ADVOCATE'];

export async function POST(req: NextRequest) {
  const guard = await requireRole(['SUPER_ADMIN', 'ADVOCATE', 'LEGAL_STAFF', 'CONTENT_EDITOR']);
  if (guard.error || !guard.current) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const actor = guard.current.user;
  const body = await req.json();
  const { action, payload } = body as { action: string; payload: Record<string, unknown> };

  try {
    // 1. Chambers Settings & Compliance Approval
    if (action === 'updateConfig') {
      if (!['SUPER_ADMIN', 'ADVOCATE', 'CONTENT_EDITOR'].includes(actor.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const nextStatus = (payload.complianceStatus as PublicationStatus) || 'PENDING_REVIEW';
      if (nextStatus === 'APPROVED' && !CAN_APPROVE_COMPLIANCE.includes(actor.role)) {
        return NextResponse.json(
          { error: 'Only an Advocate or Super Admin can grant publication approval.' },
          { status: 403 }
        );
      }

      const updated = await prisma.chambersConfig.update({
        where: { id: 'default' },
        data: {
          officeAddressEn: String(payload.officeAddressEn || ''),
          officeAddressTe: String(payload.officeAddressTe || ''),
          telephone: String(payload.telephone || ''),
          email: String(payload.email || ''),
          officeHoursEn: String(payload.officeHoursEn || ''),
          officeHoursTe: String(payload.officeHoursTe || ''),
          mapEmbedUrl: payload.mapEmbedUrl ? String(payload.mapEmbedUrl) : null,
          mapApproved:
            CAN_APPROVE_COMPLIANCE.includes(actor.role) && Boolean(payload.mapApproved),
          disclaimerEn: String(payload.disclaimerEn || ''),
          disclaimerTe: String(payload.disclaimerTe || ''),
          complianceStatus: nextStatus,
          approvedById: nextStatus === 'APPROVED' ? actor.id : undefined,
          approvedAt: nextStatus === 'APPROVED' ? new Date() : undefined,
        },
      });
      await recordAuditLog({
        actorId: actor.id,
        action: 'CHAMBERS_CONFIG_UPDATED',
        resourceType: 'CHAMBERS_CONFIG',
        resourceId: 'default',
        details: { complianceStatus: nextStatus },
      });
      return NextResponse.json({ config: updated });
    }

    // 2. Advocate Profile Management
    if (action === 'updateAdvocate') {
      if (!['SUPER_ADMIN', 'ADVOCATE'].includes(actor.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const id = String(payload.id);
      const pubStatus = (payload.publicationStatus as PublicationStatus) || 'PENDING_REVIEW';
      const updated = await prisma.advocate.update({
        where: { id },
        data: {
          fullNameEn: String(payload.fullNameEn),
          fullNameTe: String(payload.fullNameTe),
          designationEn: String(payload.designationEn),
          designationTe: String(payload.designationTe),
          academicQualificationsEn: String(payload.academicQualificationsEn),
          professionalQualificationsEn: String(payload.professionalQualificationsEn),
          enrolmentNumber: String(payload.enrolmentNumber),
          enrolmentDate: String(payload.enrolmentDate),
          originalBarCouncilEn: String(payload.originalBarCouncilEn),
          currentBarCouncilEn: String(payload.currentBarCouncilEn),
          barAssociationEn: String(payload.barAssociationEn),
          contactInfoEn: String(payload.contactInfoEn),
          publicationStatus: pubStatus,
          approvedById: pubStatus === 'APPROVED' ? actor.id : null,
          approvedAt: pubStatus === 'APPROVED' ? new Date() : null,
        },
      });
      await recordAuditLog({
        actorId: actor.id,
        action: 'ADVOCATE_UPDATED',
        resourceType: 'ADVOCATE',
        resourceId: id,
        details: { publicationStatus: pubStatus },
      });
      return NextResponse.json({ advocate: updated });
    }

    // 3. Practice Area Verification & Publication
    if (action === 'updatePracticeArea') {
      if (!['SUPER_ADMIN', 'ADVOCATE', 'CONTENT_EDITOR'].includes(actor.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const id = String(payload.id);
      const nextStatus = (payload.publicationStatus as PublicationStatus) || 'DRAFT';
      if (nextStatus === 'APPROVED' && !CAN_APPROVE_COMPLIANCE.includes(actor.role)) {
        return NextResponse.json(
          { error: 'Only an Advocate or Super Admin can approve practice areas for publication.' },
          { status: 403 }
        );
      }
      const updated = await prisma.practiceArea.update({
        where: { id },
        data: {
          titleEn: payload.titleEn ? String(payload.titleEn) : undefined,
          titleTe: payload.titleTe ? String(payload.titleTe) : undefined,
          summaryEn: payload.summaryEn ? String(payload.summaryEn) : undefined,
          summaryTe: payload.summaryTe ? String(payload.summaryTe) : undefined,
          seoTitleEn: payload.seoTitleEn ? String(payload.seoTitleEn) : undefined,
          seoDescEn: payload.seoDescEn ? String(payload.seoDescEn) : undefined,
          isVerifiedPractice: Boolean(payload.isVerifiedPractice),
          publicationStatus: nextStatus,
          approvedById: nextStatus === 'APPROVED' ? actor.id : null,
          approvedAt: nextStatus === 'APPROVED' ? new Date() : null,
        },
      });
      await recordAuditLog({
        actorId: actor.id,
        action: 'PRACTICE_AREA_UPDATED',
        resourceType: 'PRACTICE_AREA',
        resourceId: id,
        details: {
          isVerifiedPractice: updated.isVerifiedPractice,
          publicationStatus: updated.publicationStatus,
        },
      });
      return NextResponse.json({ practiceArea: updated });
    }

    // 4. Legal Article Editorial Workflow
    if (action === 'saveArticle') {
      if (!['SUPER_ADMIN', 'ADVOCATE', 'CONTENT_EDITOR'].includes(actor.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const id = payload.id ? String(payload.id) : null;
      const requestedStatus = (payload.publicationStatus as PublicationStatus) || 'DRAFT';
      if (requestedStatus === 'APPROVED' && !CAN_APPROVE_COMPLIANCE.includes(actor.role)) {
        return NextResponse.json(
          {
            error:
              'Compliance Gate: Content Editors may submit articles for review, but only a qualified Advocate or Super Admin can approve publication.',
          },
          { status: 403 }
        );
      }

      const data = {
        titleEn: String(payload.titleEn),
        titleTe: String(payload.titleTe || payload.titleEn),
        category: String(payload.category || 'General'),
        excerptEn: String(payload.excerptEn || ''),
        excerptTe: String(payload.excerptTe || ''),
        contentEn: String(payload.contentEn || ''),
        contentTe: String(payload.contentTe || ''),
        seoTitleEn: payload.seoTitleEn ? String(payload.seoTitleEn) : null,
        seoDescEn: payload.seoDescEn ? String(payload.seoDescEn) : null,
        isFeatured: Boolean(payload.isFeatured),
        publicationStatus: requestedStatus,
        publishedAt: requestedStatus === 'APPROVED' ? new Date() : undefined,
        lastUpdatedAt: new Date(),
        approvedById: requestedStatus === 'APPROVED' ? actor.id : undefined,
        approvedAt: requestedStatus === 'APPROVED' ? new Date() : undefined,
      };

      const article = id
        ? await prisma.legalArticle.update({ where: { id }, data })
        : await prisma.legalArticle.create({
            data: {
              ...data,
              slug: String(payload.slug || `article-${Date.now()}`),
              tableOfContentsEn: ['Overview', 'Statutory Framework'],
              tableOfContentsTe: ['అవలోకనం'],
              officialReferences: ['India Code'],
              relatedResourceSlugs: ['india-code'],
              authorId: actor.id,
              authorNameDisplay: actor.name,
            },
          });

      await recordAuditLog({
        actorId: actor.id,
        action: requestedStatus === 'APPROVED' ? 'ARTICLE_APPROVED' : 'ARTICLE_SAVED',
        resourceType: 'LEGAL_ARTICLE',
        resourceId: article.id,
        details: { publicationStatus: requestedStatus },
      });

      return NextResponse.json({ article });
    }

    // 5. Case Management & Verified Case Updates
    if (action === 'createCaseUpdate') {
      if (!['SUPER_ADMIN', 'ADVOCATE', 'LEGAL_STAFF'].includes(actor.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const caseId = String(payload.caseId);
      const caseRecord = await prisma.case.findUnique({
        where: { id: caseId },
        include: { client: true },
      });
      if (!caseRecord) {
        return NextResponse.json({ error: 'Case not found' }, { status: 404 });
      }

      const update = await prisma.caseUpdate.create({
        data: {
          caseId,
          authorId: actor.id,
          title: String(payload.title),
          description: String(payload.description),
          isVerifiedByStaff: true,
          isClientVisible: Boolean(payload.isClientVisible ?? true),
        },
      });

      if (payload.nextStatus) {
        await prisma.case.update({
          where: { id: caseId },
          data: { status: payload.nextStatus as CaseStatus },
        });
      }

      await prisma.notification.create({
        data: {
          userId: caseRecord.client.userId,
          title: `Verified Case Update: ${caseRecord.caseReference}`,
          body: String(payload.title),
          type: 'CASE_UPDATE',
          linkUrl: `/client/cases/${caseId}`,
        },
      });

      await recordAuditLog({
        actorId: actor.id,
        action: 'CASE_UPDATE_PUBLISHED',
        resourceType: 'CASE',
        resourceId: caseId,
      });

      return NextResponse.json({ update });
    }

    // 6. Schedule Hearing & Reminder
    if (action === 'scheduleHearing') {
      if (!['SUPER_ADMIN', 'ADVOCATE', 'LEGAL_STAFF'].includes(actor.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const caseId = String(payload.caseId);
      const hearingDate = new Date(String(payload.hearingDate));
      const hearing = await prisma.hearing.create({
        data: {
          caseId,
          hearingDate,
          courtRoom: payload.courtRoom ? String(payload.courtRoom) : null,
          bench: payload.bench ? String(payload.bench) : null,
          purpose: String(payload.purpose),
          reminderScheduledAt: new Date(hearingDate.getTime() - 24 * 60 * 60 * 1000),
          createdById: actor.id,
        },
      });

      await prisma.case.update({
        where: { id: caseId },
        data: { nextHearingDate: hearingDate, status: 'HEARING_SCHEDULED' },
      });

      const caseRec = await prisma.case.findUnique({
        where: { id: caseId },
        include: { client: true },
      });
      if (caseRec) {
        await prisma.notification.create({
          data: {
            userId: caseRec.client.userId,
            title: `Hearing Scheduled: ${caseRec.caseReference}`,
            body: `${String(payload.purpose)} on ${hearingDate.toLocaleDateString('en-IN')}`,
            type: 'HEARING',
            linkUrl: '/client/calendar',
          },
        });
      }

      await recordAuditLog({
        actorId: actor.id,
        action: 'HEARING_SCHEDULED',
        resourceType: 'HEARING',
        resourceId: hearing.id,
        details: { caseId, hearingDate: hearingDate.toISOString() },
      });

      return NextResponse.json({ hearing });
    }

    // 7. Create Client / User Account (Super Admin / Staff)
    if (action === 'createUser') {
      if (actor.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Super Admin access required.' }, { status: 403 });
      }
      const role = (payload.role as UserRole) || 'CLIENT';
      const passwordHash = await hashPassword(String(payload.password || 'TempPass#2026!'));
      const user = await prisma.user.create({
        data: {
          email: String(payload.email).toLowerCase().trim(),
          name: String(payload.name),
          phone: payload.phone ? String(payload.phone) : null,
          role,
          passwordHash,
          isActive: true,
          clientProfile:
            role === 'CLIENT'
              ? {
                  create: {
                    clientCode: `CL-${Date.now().toString().slice(-6)}`,
                    organizationName: payload.organizationName
                      ? String(payload.organizationName)
                      : null,
                    isDemoData: Boolean(payload.isDemoData),
                  },
                }
              : undefined,
        },
      });
      await recordAuditLog({
        actorId: actor.id,
        action: 'USER_CREATED',
        resourceType: 'USER',
        resourceId: user.id,
        details: { role },
      });
      return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role } });
    }

    return NextResponse.json({ error: 'Unknown CMS action' }, { status: 400 });
  } catch (err) {
    console.error('[admin-cms-error]', err);
    return NextResponse.json({ error: 'CMS operation failed' }, { status: 500 });
  }
}
