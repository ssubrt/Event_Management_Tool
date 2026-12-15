import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { comparePassword, generateToken } from '@/lib/auth-utils';
import { z } from 'zod';
import { setSessionCookie } from '@/lib/session';
import { enforceRateLimit } from '@/lib/rate-limit';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').transform((value) => value.toLowerCase()),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get('origin') !== request.nextUrl.origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const limited = await enforceRateLimit(request, 'login', 10, 900);
    if (limited) return limited;
    const body = await readJsonBody(request, 4096);
    const validatedData = loginSchema.parse(body);

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check password
    const isValidPassword = await comparePassword(validatedData.password, user.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }
    if (!user.emailVerifiedAt) return NextResponse.json({ error: 'Please verify your email before signing in' }, { status: 403 });

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user;

    const response = NextResponse.json({ user: userWithoutPassword });
    setSessionCookie(response, token);
    return response;
  } catch (error :any) {
    const bodyError = bodyErrorResponse(error);
    if (bodyError) return bodyError;
    logServerError('auth.login', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    );
  }
}
