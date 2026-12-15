import { createHash, randomBytes } from 'crypto';
import { AccountTokenPurpose } from '@prisma/client';
import { prisma } from './prisma';

export class AccountEmailDeliveryError extends Error {
  constructor(readonly status: number, readonly providerMessage?: string) {
    super(`Email delivery failed (${status})`);
    this.name = 'AccountEmailDeliveryError';
  }
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.APP_URL);
}

export function hashAccountToken(token: string) { return createHash('sha256').update(token).digest('hex'); }

async function sendEmail(to: string, subject: string, text: string, idempotencyKey: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error('Email delivery is not configured');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const providerMessage = typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string'
      ? body.message.slice(0, 300)
      : undefined;
    throw new AccountEmailDeliveryError(response.status, providerMessage);
  }
}

export async function createAccountToken(userId: string, purpose: AccountTokenPurpose, hours: number) {
  const token = randomBytes(32).toString('hex');
  const record = await prisma.accountToken.create({ data: {
    userId, purpose, tokenHash: hashAccountToken(token), expiresAt: new Date(Date.now() + hours * 3600000),
  } });
  return { token, id: record.id };
}

export async function sendAccountEmail(to: string, purpose: AccountTokenPurpose, token: string, idempotencyKey: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const appUrl = process.env.APP_URL;
  if (!key || !from || !appUrl) throw new Error('Email delivery is not configured');
  const path = purpose === 'PASSWORD_RESET' ? '/auth/reset' : purpose === 'INVITATION' ? '/auth/invite' : '/auth/verify';
  const link = new URL(path, appUrl);
  link.searchParams.set('token', token);
  const subject = purpose === 'PASSWORD_RESET' ? 'Reset your EventEase password' : purpose === 'INVITATION' ? 'Your EventEase invitation' : 'Verify your EventEase email';
  await sendEmail(to, subject, `${subject}\n\nOpen this link to continue: ${link.toString()}\n\nIf you did not request this, you can ignore this email.`, idempotencyKey);
}

