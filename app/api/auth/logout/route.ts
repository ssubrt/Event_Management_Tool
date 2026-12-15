import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/session';

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const response = NextResponse.json({ success: true });
  clearSessionCookie(response);
  return response;
}
