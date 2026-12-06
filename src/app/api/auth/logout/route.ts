import { NextRequest, NextResponse } from 'next/server';
import { destroyCurrentSession, getCurrentUser } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const current = await getCurrentUser();
  if (current) {
    await recordAuditLog({
      actorId: current.user.id,
      action: 'AUTH_LOGOUT',
      resourceType: 'USER',
      resourceId: current.user.id,
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });
  }
  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
