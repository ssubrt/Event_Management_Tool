import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { verifyToken } from './auth-utils';
import { prisma } from './prisma';
import { SESSION_COOKIE } from './session';

export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
};

export async function requireAuth(request: NextRequest): Promise<AuthUser | null> {
  const unsafeMethod = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
  if (unsafeMethod && request.headers.get('origin') !== request.nextUrl.origin) return null;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, role: true, sessionVersion: true, emailVerifiedAt: true },
  });
  if (!user || !user.emailVerifiedAt || user.sessionVersion !== payload.sessionVersion) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export function canManageEvent(user: AuthUser, creatorId: string) {
  return user.role === UserRole.ADMIN || user.role === UserRole.STAFF || user.id === creatorId;
}

export function canDeleteEvent(user: AuthUser, creatorId: string) {
  return user.role === UserRole.ADMIN || user.id === creatorId;
}
