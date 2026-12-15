import { NextRequest, NextResponse } from 'next/server';
import { AccountTokenPurpose } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createAccountToken, emailConfigured, sendAccountEmail } from '@/lib/account-email';
import { enforceRateLimit } from '@/lib/rate-limit';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimit(request, 'verify-email', 5, 3600); if (limited) return limited;
  if (!emailConfigured()) return NextResponse.json({ error: 'Email delivery is not configured' }, { status: 503 });
  let email: string;
  try { email = z.string().trim().email().transform((value) => value.toLowerCase()).parse((await readJsonBody(request, 4096) as { email?: string }).email); }
  catch (error) { return bodyErrorResponse(error) ?? NextResponse.json({ error: 'Invalid email' }, { status: 400 }); }
  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.emailVerifiedAt) {
    const token = await createAccountToken(user.id, AccountTokenPurpose.EMAIL_VERIFY, 24);
    await sendAccountEmail(email, AccountTokenPurpose.EMAIL_VERIFY, token.token, `verify/${token.id}`);
  }
  return NextResponse.json({ message: 'If verification is pending, an email has been sent' });
}
