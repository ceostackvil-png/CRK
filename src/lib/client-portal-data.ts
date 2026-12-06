import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function requireClientPortalContext() {
  const current = await getCurrentUser();
  if (!current) {
    redirect('/client/login');
  }

  const user = current.user;
  const isStaff = ['SUPER_ADMIN', 'ADVOCATE', 'LEGAL_STAFF', 'CONTENT_EDITOR'].includes(
    user.role
  );

  let clientProfile = user.clientProfile;
  if (!clientProfile && isStaff) {
    // Allow staff previewing client portal to view the demo client profile if present
    clientProfile = await prisma.clientProfile.findFirst({
      orderBy: { createdAt: 'asc' },
    });
  }

  if (!clientProfile) {
    redirect('/client/login');
  }

  const [cases, notifications, threads] = await Promise.all([
    prisma.case.findMany({
      where: { clientId: clientProfile.id },
      include: {
        assignedAdvocate: {
          select: { fullNameEn: true, designationEn: true, enrolmentNumber: true },
        },
        updates: {
          where: { isClientVisible: true, isVerifiedByStaff: true },
          orderBy: { updateDate: 'desc' },
        },
        hearings: { orderBy: { hearingDate: 'asc' } },
        documents: {
          where: { isClientVisible: true },
          include: { versions: { orderBy: { versionNumber: 'desc' } } },
          orderBy: { updatedAt: 'desc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 15,
    }),
    prisma.messageThread.findMany({
      where: { clientId: clientProfile.id },
      include: {
        case: { select: { caseReference: true, caseTitle: true } },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { sender: { select: { name: true, role: true } } },
        },
      },
      orderBy: { updatedAt: 'desc' },
    }),
  ]);

  return { user, clientProfile, cases, notifications, threads };
}
