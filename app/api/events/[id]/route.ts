import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { canDeleteEvent, canManageEvent, forbidden, requireAuth, unauthorized } from '@/lib/auth-server';
import { prisma } from '@/lib/prisma';
import { canTransitionEvent, updateEventSchema } from '@/lib/event-validation';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const event = await prisma.event.findUnique({
    where: { id: params.id },
    include: {
      creator: { select: { id: true, name: true, email: true } },
      _count: { select: { rsvps: true } },
    },
  });
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

  const publicEvent = event.isPublic && event.status === 'PUBLISHED';
  const user = await requireAuth(request);
  if (!publicEvent && !user) return unauthorized();
  if (!publicEvent && user && !canManageEvent(user, event.creatorId)) return forbidden();

  if (user && canManageEvent(user, event.creatorId)) {
    const rsvps = await prisma.rSVP.findMany({ where: { eventId: event.id }, orderBy: { createdAt: 'desc' } });
    return NextResponse.json({ ...event, rsvps });
  }
  return NextResponse.json(event);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();

  try {
    const data = updateEventSchema.parse(await readJsonBody(request));
    const existing = await prisma.event.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    if (!canManageEvent(user, existing.creatorId)) return forbidden();
    if (data.status && !canTransitionEvent(existing.status, data.status)) {
      return NextResponse.json({ error: `Cannot change event from ${existing.status} to ${data.status}` }, { status: 409 });
    }
    const effectiveStart = data.startDate ?? existing.startDate;
    const effectiveEnd = data.endDate === undefined ? existing.endDate : data.endDate;
    if (effectiveEnd && effectiveEnd < effectiveStart) {
      return NextResponse.json({ error: 'End date must be on or after the start date' }, { status: 400 });
    }
    if (data.maxAttendees !== undefined && data.maxAttendees !== null) {
      const confirmed = await prisma.rSVP.count({ where: { eventId: existing.id, status: 'CONFIRMED' } });
      if (data.maxAttendees < confirmed) return NextResponse.json({ error: 'Capacity cannot be lower than confirmed RSVPs' }, { status: 409 });
    }
    const updated = await prisma.event.update({
      where: { id: params.id }, data,
      include: { creator: { select: { id: true, name: true, email: true } }, _count: { select: { rsvps: true } } },
    });
    return NextResponse.json(updated);
  } catch (error) {
    const bodyError = bodyErrorResponse(error);
    if (bodyError) return bodyError;
    if (error instanceof z.ZodError) return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    logServerError('event.update', error);
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();

  const event = await prisma.event.findUnique({ where: { id: params.id } });
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  if (!canDeleteEvent(user, event.creatorId)) return forbidden();

  await prisma.event.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
