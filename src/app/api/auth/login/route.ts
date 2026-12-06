import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { createSessionForUser, isStaffRole, verifyPassword } from '@/lib/auth';
import { decryptText } from '@/lib/crypto';
import { verifyTotpCode } from '@/lib/totp';
import { checkRateLimit } from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/audit';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  totpCode: z.string().optional(),
  portal: z.enum(['client', 'admin']).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid credentials format' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const rl = checkRateLimit(`login:${ip}:${email}`, 12, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many authentication attempts. Please try again later.' },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { clientProfile: true },
    });

    if (!user || !user.isActive) {
      await recordAuditLog({
        action: 'AUTH_LOGIN_FAILED',
        resourceType: 'USER',
        details: { email, reason: 'not_found_or_inactive' },
        ipAddress: ip,
      });
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return NextResponse.json(
        { error: 'Account temporarily locked due to repeated failed attempts.' },
        { status: 423 }
      );
    }

    const passwordValid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!passwordValid) {
      const nextAttempts = user.failedLoginAttempts + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextAttempts,
          lockedUntil:
            nextAttempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      await recordAuditLog({
        actorId: user.id,
        action: 'AUTH_LOGIN_FAILED',
        resourceType: 'USER',
        resourceId: user.id,
        details: { reason: 'bad_password' },
        ipAddress: ip,
      });
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    if (parsed.data.portal === 'admin' && !isStaffRole(user.role)) {
      return NextResponse.json(
        { error: 'Authorised chambers staff credentials are required.' },
        { status: 403 }
      );
    }

    let mfaVerified = false;
    if (user.mfaEnabled && user.mfaSecretEnc) {
      if (!parsed.data.totpCode) {
        return NextResponse.json(
          { mfaRequired: true, message: 'Multi-factor authentication code required.' },
          { status: 200 }
        );
      }
      const secret = decryptText(user.mfaSecretEnc);
      if (!verifyTotpCode(secret, parsed.data.totpCode)) {
        return NextResponse.json({ error: 'Invalid MFA verification code' }, { status: 401 });
      }
      mfaVerified = true;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    await createSessionForUser({
      userId: user.id,
      role: user.role,
      mfaVerified,
      ipAddress: ip,
      userAgent: req.headers.get('user-agent'),
    });

    await recordAuditLog({
      actorId: user.id,
      action: 'AUTH_LOGIN_SUCCESS',
      resourceType: 'USER',
      resourceId: user.id,
      details: { role: user.role, portal: parsed.data.portal || 'auto' },
      ipAddress: ip,
    });

    const redirectTo = isStaffRole(user.role) && parsed.data.portal !== 'client'
      ? '/admin/dashboard'
      : '/client/dashboard';

    return NextResponse.json({
      ok: true,
      role: user.role,
      redirectTo,
    });
  } catch (err) {
    console.error('[login-error]', err);
    return NextResponse.json({ error: 'Authentication service error' }, { status: 500 });
  }
}
