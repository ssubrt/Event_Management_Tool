import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canManageEvent, forbidden, requireAuth, unauthorized } from '@/lib/auth-server';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth(request);
    if (!user) return unauthorized();

    // Check if user owns the event or has admin/staff role
    const event = await prisma.event.findUnique({
      where: { id: params.id },
      include: {
        rsvps: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    if (!canManageEvent(user, event.creatorId)) return forbidden();

    // Generate CSV content
    const csvHeader = 'Name,Email,Phone,Message,Status,RSVP Date\n';
    const csvCell = (value: unknown) => {
      let text = String(value ?? '');
      if (/^[\s]*[=+@-]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const csvRows = event.rsvps.map((rsvp) => [
      rsvp.name, rsvp.email, rsvp.phone, rsvp.message, rsvp.status, rsvp.createdAt.toISOString(),
    ].map(csvCell).join(',')).join('\n');

    const csvContent = csvHeader + csvRows;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="event-${event.id}-attendees.csv"`,
      },
    });
  } catch (error : any) {
    logServerError('attendees.export', error);
    return NextResponse.json({ error: 'Failed to export attendees' }, { status: 500 });
  }
}
