import { NextRequest, NextResponse } from 'next/server';
import { AccountTokenPurpose } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashAccountToken } from '@/lib/account-email';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

export async function POST(request: NextRequest) {
  try {
    const { token } = z.object({ token: z.string().length(64) }).parse(await readJsonBody(request, 4096));
    const record = await prisma.accountToken.findUnique({ where: { tokenHash: hashAccountToken(token) } });
    if (!record || record.purpose !== AccountTokenPurpose.EMAIL_VERIFY || record.usedAt || record.expiresAt < new Date()) return NextResponse.json({ error: 'Verification link is invalid or expired' }, { status: 400 });
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.accountToken.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (claimed.count !== 1) throw new Error('TOKEN_USED');
      await tx.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } });
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    const bodyError = bodyErrorResponse(error); if (bodyError) return bodyError;
    return NextResponse.json({ error: 'Verification link is invalid or expired' }, { status: 400 });
  }
}
