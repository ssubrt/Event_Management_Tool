import { NextRequest, NextResponse } from 'next/server';
import { Prisma, RSVPStatus } from '@prisma/client';
import { z } from 'zod';
import { canManageEvent, forbidden, requireAuth, unauthorized } from '@/lib/auth-server';
import { prisma } from '@/lib/prisma';
import { readJsonBody, bodyErrorResponse } from '@/lib/request-json';

const schema = z.object({ status: z.nativeEnum(RSVPStatus) });

export async function PATCH(request: NextRequest, { params }: { params: { id: string; rsvpId: string } }) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();
  const event = await prisma.event.findUnique({ where: { id: params.id }, select: { id: true, creatorId: true } });
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  if (!canManageEvent(user, event.creatorId)) return forbidden();

  let input: z.infer<typeof schema>;
  try { input = schema.parse(await readJsonBody(request, 4096)); }
  catch (error) { return bodyErrorResponse(error) ?? NextResponse.json({ error: 'Invalid RSVP status' }, { status: 400 }); }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const current = await tx.rSVP.findFirst({ where: { id: params.rsvpId, eventId: params.id } });
      if (!current) return { error: 'not_found' } as const;
      if (current.status === input.status) return { rsvp: current } as const;
      if (input.status === RSVPStatus.CONFIRMED) {
        const currentEvent = await tx.event.findUnique({ where: { id: params.id }, select: { maxAttendees: true } });
        if (currentEvent?.maxAttendees !== null && currentEvent?.maxAttendees !== undefined) {
          const count = await tx.rSVP.count({ where: { eventId: params.id, status: RSVPStatus.CONFIRMED } });
          if (count >= currentEvent.maxAttendees) return { error: 'full' } as const;
        }
      }
      const rsvp = await tx.rSVP.update({ where: { id: current.id }, data: { status: input.status } });
      return { rsvp } as const;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if ('error' in result) return NextResponse.json({ error: result.error === 'full' ? 'Event is full' : 'RSVP not found' }, { status: result.error === 'full' ? 409 : 404 });
    return NextResponse.json(result);
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2034') {
      return NextResponse.json({ error: 'Availability changed. Please retry.' }, { status: 409 });
    }
    throw error;
  }
}
