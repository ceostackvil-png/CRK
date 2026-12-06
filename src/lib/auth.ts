import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { prisma } from './db';
import { sha256Hex, randomTokenHex } from './crypto';
import type { UserRole } from '@prisma/client';

export const SESSION_COOKIE_NAME = 'crk_session';

const STAFF_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADVOCATE', 'LEGAL_STAFF', 'CONTENT_EDITOR'];

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_JWT_SECRET || 'dev-crk-chambers-local-secret-change-in-production-9f8e7d6c5b4a';
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function isStaffRole(role: UserRole): boolean {
  return STAFF_ROLES.includes(role);
}

export interface SessionPayload {
  sid: string;
  sub: string;
  role: UserRole;
  mfaVerified: boolean;
}

export async function createSessionForUser(params: {
  userId: string;
  role: UserRole;
  mfaVerified: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const rawToken = randomTokenHex(32);
  const tokenHash = sha256Hex(rawToken);
  const ttlHours = Number(process.env.SESSION_TTL_HOURS || '12');
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  const session = await prisma.session.create({
    data: {
      userId: params.userId,
      tokenHash,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
      mfaVerified: params.mfaVerified,
      expiresAt,
    },
  });

  const jwt = await new SignJWT({
    sid: session.id,
    sub: params.userId,
    role: params.role,
    mfaVerified: params.mfaVerified,
    tok: rawToken,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getJwtSecret());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });

  return { session, expiresAt };
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, getJwtSecret());
      if (typeof payload.sid === 'string') {
        await prisma.session.deleteMany({ where: { id: payload.sid } });
      }
    } catch {
      // ignore invalid token on logout
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const sid = payload.sid as string | undefined;
    const rawToken = payload.tok as string | undefined;
    if (!sid || !rawToken) return null;

    const session = await prisma.session.findUnique({
      where: { id: sid },
      include: {
        user: {
          include: {
            clientProfile: true,
            advocateProfile: true,
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    if (session.tokenHash !== sha256Hex(rawToken)) {
      return null;
    }

    if (!session.user.isActive) {
      return null;
    }

    return {
      user: session.user,
      sessionId: session.id,
      mfaVerified: session.mfaVerified,
    };
  } catch {
    return null;
  }
}

export async function requireRole(allowedRoles: UserRole[]) {
  const current = await getCurrentUser();
  if (!current) {
    return { error: 'Unauthorized', status: 401 as const, current: null };
  }
  if (!allowedRoles.includes(current.user.role)) {
    return { error: 'Forbidden', status: 403 as const, current: null };
  }
  return { error: null, status: 200 as const, current };
}
