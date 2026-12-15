import { NextRequest, NextResponse } from 'next/server';
import { AccountTokenPurpose } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashAccountToken } from '@/lib/account-email';
import { hashPassword } from '@/lib/auth-utils';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

export async function POST(request: NextRequest) {
  try {
    const input = z.object({ token: z.string().length(64), name: z.string().trim().min(1).max(200), password: z.string().min(12).max(128) }).parse(await readJsonBody(request, 4096));
    const record = await prisma.accountToken.findUnique({ where: { tokenHash: hashAccountToken(input.token) } });
    if (!record || record.purpose !== AccountTokenPurpose.INVITATION || record.usedAt || record.expiresAt < new Date()) return NextResponse.json({ error: 'Invitation is invalid or expired' }, { status: 400 });
    const password = await hashPassword(input.password);
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.accountToken.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (claimed.count !== 1) throw new Error('TOKEN_USED');
      await tx.user.update({ where: { id: record.userId }, data: { name: input.name, password, emailVerifiedAt: new Date(), sessionVersion: { increment: 1 } } });
    });
    return NextResponse.json({ success: true });
  } catch (error) { return bodyErrorResponse(error) ?? NextResponse.json({ error: 'Invitation is invalid, expired, or details are invalid' }, { status: 400 }); }
}
