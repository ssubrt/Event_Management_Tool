import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { enforceRateLimit } from '@/lib/rate-limit';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

const rsvpSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200),
  email: z.string().trim().email('Valid email is required').transform((value) => value.toLowerCase()),
  phone: z.string().trim().regex(/^\d{0,10}$/, 'Phone number must contain only digits and at most 10 digits').optional(),
  message: z.string().trim().max(2000).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const limited = await enforceRateLimit(request, `rsvp:${params.id}`, 20, 3600);
    if (limited) return limited;
    const body = await readJsonBody(request, 8192);
    const validatedData = rsvpSchema.parse(body);

    // Check if event exists and is public
    const event = await prisma.event.findUnique({ where: { id: params.id } });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    if (!event.isPublic) {
      return NextResponse.json(
        { error: 'Event is not public' },
        { status: 403 }
      );
    }

    if (event.status !== 'PUBLISHED') {
      return NextResponse.json(
        { error: 'Event is not available for RSVP' },
        { status: 403 }
      );
    }

    const eventEnd = event.endDate ?? event.startDate;
    if (eventEnd < new Date()) return NextResponse.json({ error: 'Event has ended' }, { status: 403 });

    // Check if user already RSVPed
    const existingRsvp = await prisma.rSVP.findUnique({
      where: {
        eventId_email: {
          eventId: params.id,
          email: validatedData.email,
        },
      },
    });

    if (existingRsvp) {
      return NextResponse.json(
        { error: 'You have already RSVPed to this event' },
        { status: 409 }
      );
    }

    const rsvp = await prisma.$transaction(async (tx) => {
      const currentEvent = await tx.event.findUnique({ where: { id: params.id } });
      if (!currentEvent || !currentEvent.isPublic || currentEvent.status !== 'PUBLISHED' || (currentEvent.endDate ?? currentEvent.startDate) < new Date()) {
        throw new Error('EVENT_UNAVAILABLE');
      }
      if (currentEvent.maxAttendees !== null) {
        const confirmed = await tx.rSVP.count({ where: { eventId: params.id, status: 'CONFIRMED' } });
        if (confirmed >= currentEvent.maxAttendees) throw new Error('EVENT_FULL');
      }
      return tx.rSVP.create({ data: { ...validatedData, eventId: params.id, status: 'PENDING' } });
    }, { isolationLevel: 'Serializable' });

    return NextResponse.json(rsvp, { status: 201 });
  } catch (error) {
    const bodyError = bodyErrorResponse(error);
    if (bodyError) return bodyError;
    logServerError('rsvp.create', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === 'EVENT_FULL') {
      return NextResponse.json({ error: 'Event is full' }, { status: 409 });
    }
    if (error instanceof Error && error.message === 'EVENT_UNAVAILABLE') {
      return NextResponse.json({ error: 'Event is no longer available' }, { status: 409 });
    }
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      return NextResponse.json({ error: 'You have already RSVPed to this event' }, { status: 409 });
    }
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2034') {
      return NextResponse.json({ error: 'Event availability changed. Please try again.' }, { status: 409 });
    }
    return NextResponse.json(
      { error: 'Failed to create RSVP' },
      { status: 500 }
    );
  }
}
