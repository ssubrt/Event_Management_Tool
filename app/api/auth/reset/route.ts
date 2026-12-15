import { NextRequest, NextResponse } from 'next/server';
import { AccountTokenPurpose } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashAccountToken } from '@/lib/account-email';
import { hashPassword } from '@/lib/auth-utils';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

export async function POST(request: NextRequest) {
  try {
    const input = z.object({ token: z.string().length(64), password: z.string().min(12).max(128) }).parse(await readJsonBody(request, 4096));
    const record = await prisma.accountToken.findUnique({ where: { tokenHash: hashAccountToken(input.token) } });
    if (!record || record.purpose !== AccountTokenPurpose.PASSWORD_RESET || record.usedAt || record.expiresAt < new Date()) return NextResponse.json({ error: 'Reset link is invalid or expired' }, { status: 400 });
    const password = await hashPassword(input.password);
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.accountToken.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (claimed.count !== 1) throw new Error('TOKEN_USED');
      await tx.user.update({ where: { id: record.userId }, data: { password, sessionVersion: { increment: 1 } } });
    });
    return NextResponse.json({ success: true });
  } catch (error) { return bodyErrorResponse(error) ?? NextResponse.json({ error: 'Reset link is invalid, expired, or password is too short' }, { status: 400 }); }
}
