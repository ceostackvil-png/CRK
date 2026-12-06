import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser, hashPassword, verifyPassword } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { recordAuditLog } from '@/lib/audit';

export async function PATCH(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const schema = z.object({
    phone: z.string().min(6).max(30).optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(10).optional(),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid settings input' }, { status: 400 });
  }

  const updateData: { phone?: string; passwordHash?: string } = {};

  if (parsed.data.phone) {
    updateData.phone = parsed.data.phone;
  }

  if (parsed.data.newPassword) {
    if (!parsed.data.currentPassword) {
      return NextResponse.json({ error: 'Current password is required.' }, { status: 400 });
    }
    const ok = await verifyPassword(parsed.data.currentPassword, current.user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
    }
    updateData.passwordHash = await hashPassword(parsed.data.newPassword);
  }

  await prisma.user.update({
    where: { id: current.user.id },
    data: updateData,
  });

  await recordAuditLog({
    actorId: current.user.id,
    action: 'CLIENT_SETTINGS_UPDATED',
    resourceType: 'USER',
    resourceId: current.user.id,
  });

  return NextResponse.json({ ok: true });
}
