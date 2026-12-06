import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { randomTokenHex, sha256Hex } from '@/lib/crypto';
import { sendTransactionalEmail } from '@/lib/mailer';
import { checkRateLimit } from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
  const body = await req.json();

  if (body.token && body.newPassword) {
    const schema = z.object({
      token: z.string().min(20),
      newPassword: z.string().min(10),
    });
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Password must be at least 10 characters.' }, { status: 400 });
    }

    const tokenHash = sha256Hex(parsed.data.token);
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: tokenHash,
        passwordResetExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hashPassword(parsed.data.newPassword),
        passwordResetToken: null,
        passwordResetExpiresAt: null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    await prisma.session.deleteMany({ where: { userId: user.id } });
    await recordAuditLog({
      actorId: user.id,
      action: 'PASSWORD_RESET_COMPLETED',
      resourceType: 'USER',
      resourceId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  }

  const emailParsed = z.object({ email: z.string().email() }).safeParse(body);
  if (!emailParsed.success) {
    return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
  }

  const email = emailParsed.data.email.toLowerCase().trim();
  const rl = checkRateLimit(`pwreset:${ip}:${email}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && user.isActive) {
    const rawToken = randomTokenHex(24);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: sha256Hex(rawToken),
        passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/client/login?reset=${rawToken}`;
    await sendTransactionalEmail({
      to: user.email,
      subject: 'CRK Law Chambers — Password Reset Request',
      text: `Use the following link within 30 minutes to reset your password: ${resetUrl}`,
    });
    await recordAuditLog({
      actorId: user.id,
      action: 'PASSWORD_RESET_REQUESTED',
      resourceType: 'USER',
      resourceId: user.id,
      ipAddress: ip,
    });
  }

  return NextResponse.json({
    ok: true,
    message: 'If an active account matches that email, reset instructions have been issued.',
  });
}
