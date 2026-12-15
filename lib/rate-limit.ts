import { createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from './prisma';

export async function enforceRateLimit(request: NextRequest, action: string, maxAttempts: number, windowSeconds: number) {
  const clientIp = request.ip ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const key = createHash('sha256').update(`${action}:${clientIp}`).digest('hex');
  const resetAt = new Date(Date.now() + windowSeconds * 1000);
  const rows = await prisma.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "rate_limits" ("key", "attempts", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE WHEN "rate_limits"."resetAt" <= NOW() THEN 1 ELSE "rate_limits"."attempts" + 1 END,
      "resetAt" = CASE WHEN "rate_limits"."resetAt" <= NOW() THEN ${resetAt} ELSE "rate_limits"."resetAt" END
    RETURNING "attempts"
  `;
  if (rows[0]?.attempts > maxAttempts) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429, headers: { 'Retry-After': String(windowSeconds) } });
  }
  return null;
}
