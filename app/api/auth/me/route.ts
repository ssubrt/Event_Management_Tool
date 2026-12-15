import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, unauthorized } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();
  return NextResponse.json({ user }, { headers: { 'Cache-Control': 'no-store' } });
}
