import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth-utils';
import { z } from 'zod';
import { enforceRateLimit } from '@/lib/rate-limit';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().trim().email('Valid email is required').transform((value) => value.toLowerCase()),
  password: z.string().min(12, 'Password must be at least 12 characters').max(128),
});

export async function POST(request: NextRequest) {
  try {
    if (request.headers.get('origin') !== request.nextUrl.origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const limited = await enforceRateLimit(request, 'register', 5, 3600);
    if (limited) return limited;
    const body = await readJsonBody(request, 4096);
    const validatedData = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user
    await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        role: 'EVENT_OWNER',
      },
    });

    return NextResponse.json({ message: 'Account created. You can now sign in.' }, { status: 201 });
  } catch (error :any) {
    const bodyError = bodyErrorResponse(error);
    if (bodyError) return bodyError;
    logServerError('auth.register', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
