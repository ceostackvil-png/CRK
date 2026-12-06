import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { encryptText, decryptText } from '@/lib/crypto';
import { buildOtpAuthUri, generateTotpSecret, verifyTotpCode } from '@/lib/totp';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const action = z.enum(['setup', 'enable', 'disable']).safeParse(body.action);
  if (!action.success) {
    return NextResponse.json({ error: 'Invalid MFA action' }, { status: 400 });
  }

  if (action.data === 'setup') {
    const secret = generateTotpSecret();
    const encrypted = encryptText(secret);
    await prisma.user.update({
      where: { id: current.user.id },
      data: { mfaSecretEnc: encrypted },
    });
    return NextResponse.json({
      secret,
      otpauthUri: buildOtpAuthUri(current.user.email, secret),
    });
  }

  if (action.data === 'enable') {
    const code = String(body.code || '');
    if (!current.user.mfaSecretEnc) {
      return NextResponse.json({ error: 'MFA setup not initiated' }, { status: 400 });
    }
    const secret = decryptText(current.user.mfaSecretEnc);
    if (!verifyTotpCode(secret, code)) {
      return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
    }
    await prisma.user.update({
      where: { id: current.user.id },
      data: { mfaEnabled: true },
    });
    await recordAuditLog({
      actorId: current.user.id,
      action: 'MFA_ENABLED',
      resourceType: 'USER',
      resourceId: current.user.id,
    });
    return NextResponse.json({ ok: true, mfaEnabled: true });
  }

  await prisma.user.update({
    where: { id: current.user.id },
    data: { mfaEnabled: false, mfaSecretEnc: null },
  });
  await recordAuditLog({
    actorId: current.user.id,
    action: 'MFA_DISABLED',
    resourceType: 'USER',
    resourceId: current.user.id,
  });
  return NextResponse.json({ ok: true, mfaEnabled: false });
}
