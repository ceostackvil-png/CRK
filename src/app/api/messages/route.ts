import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, isStaffRole } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { recordAuditLog } from '@/lib/audit';

const messageSchema = z.object({
  threadId: z.string().optional(),
  clientId: z.string().optional(),
  caseId: z.string().optional(),
  subject: z.string().min(2).max(200).optional(),
  body: z.string().min(1).max(4000),
});

export async function GET() {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const staff = isStaffRole(current.user.role);
  const where = staff
    ? {}
    : { client: { userId: current.user.id } };

  const threads = await prisma.messageThread.findMany({
    where,
    include: {
      case: { select: { id: true, caseReference: true, caseTitle: true } },
      client: { include: { user: { select: { id: true, name: true, email: true } } } },
      messages: {
        orderBy: { createdAt: 'asc' },
        include: { sender: { select: { id: true, name: true, role: true } } },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ threads });
}

export async function POST(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json = await req.json();
  const parsed = messageSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid message payload' }, { status: 400 });
  }

  const staff = isStaffRole(current.user.role);

  if (parsed.data.threadId) {
    const thread = await prisma.messageThread.findUnique({
      where: { id: parsed.data.threadId },
      include: { client: true },
    });
    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }
    if (!staff && thread.client.userId !== current.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const msg = await prisma.message.create({
      data: {
        threadId: thread.id,
        senderId: current.user.id,
        body: parsed.data.body.trim(),
        isReadByClient: !staff,
        isReadByStaff: staff,
      },
    });

    await prisma.messageThread.update({
      where: { id: thread.id },
      data: { updatedAt: new Date() },
    });

    if (staff) {
      await prisma.notification.create({
        data: {
          userId: thread.client.userId,
          title: `New message regarding ${thread.subject}`,
          body: parsed.data.body.slice(0, 140),
          type: 'MESSAGE',
          linkUrl: '/client/messages',
        },
      });
    }

    await recordAuditLog({
      actorId: current.user.id,
      action: 'SECURE_MESSAGE_SENT',
      resourceType: 'MESSAGE_THREAD',
      resourceId: thread.id,
    });

    return NextResponse.json({ message: msg }, { status: 201 });
  }

  // Create new thread
  let targetClientId = parsed.data.clientId;
  if (!staff) {
    if (!current.user.clientProfile) {
      return NextResponse.json({ error: 'Client profile missing' }, { status: 400 });
    }
    targetClientId = current.user.clientProfile.id;
  }

  if (!targetClientId || !parsed.data.subject) {
    return NextResponse.json(
      { error: 'Subject and client target are required for a new thread.' },
      { status: 400 }
    );
  }

  const thread = await prisma.messageThread.create({
    data: {
      clientId: targetClientId,
      caseId: parsed.data.caseId || null,
      subject: parsed.data.subject.trim(),
      messages: {
        create: {
          senderId: current.user.id,
          body: parsed.data.body.trim(),
          isReadByClient: !staff,
          isReadByStaff: staff,
        },
      },
    },
    include: { messages: true },
  });

  return NextResponse.json({ thread }, { status: 201 });
}
