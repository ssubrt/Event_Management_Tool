import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { EventStatus, Prisma, UserRole } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, unauthorized } from '@/lib/auth-server';
import { createEventSchema } from '@/lib/event-validation';
import { prisma } from '@/lib/prisma';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

export const dynamic = 'force-dynamic';

function listWhere(user: { id: string; role: UserRole }, status?: EventStatus, search?: string) {
  const where: Prisma.EventWhereInput = {};
  if (user.role === UserRole.EVENT_OWNER) where.creatorId = user.id;
  if (status) where.status = status;
  if (search) where.OR = [
    { title: { contains: search, mode: 'insensitive' } },
    { description: { contains: search, mode: 'insensitive' } },
  ];
  return where;
}
export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();

  const params = request.nextUrl.searchParams;
  const page = Number(params.get('page') ?? '1');
  const limit = Number(params.get('limit') ?? '10');
  const statusParam = params.get('status');
  const search = params.get('search')?.trim();
  if (search && search.length > 100) return NextResponse.json({ error: 'Search is too long' }, { status: 400 });
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return NextResponse.json({ error: 'page must be positive and limit must be between 1 and 100' }, { status: 400 });
  }
  if (statusParam && statusParam !== 'ALL' && !Object.values(EventStatus).includes(statusParam as EventStatus)) {
    return NextResponse.json({ error: 'Invalid event status' }, { status: 400 });
  }

  const where = listWhere(user, statusParam && statusParam !== 'ALL' ? statusParam as EventStatus : undefined, search);
  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where, include: { creator: { select: { id: true, name: true, email: true } }, _count: { select: { rsvps: true } } },
      orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit,
    }),
    prisma.event.count({ where }),
  ]);
  return NextResponse.json({ events, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function POST(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();

  try {
    const data = createEventSchema.parse(await readJsonBody(request));
    const event = await prisma.event.create({
      data: { ...data, creatorId: user.id },
      include: { creator: { select: { id: true, name: true, email: true } }, _count: { select: { rsvps: true } } },
    });
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    const bodyError = bodyErrorResponse(error);
    if (bodyError) return bodyError;
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    logServerError('event.create', error);
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}
