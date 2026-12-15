import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, unauthorized } from '@/lib/auth-server';
import { Prisma, UserRole } from '@prisma/client';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request);
    if (!session) return unauthorized();

    // Get stats based on user role
    const creatorId = session.role === UserRole.EVENT_OWNER ? session.id : undefined;
    const whereClause: Prisma.EventWhereInput = creatorId ? { creatorId } : {};
    const rsvpScope: Prisma.RSVPWhereInput = creatorId ? { event: { creatorId } } : {};
    
    // ADMIN and STAFF see system-wide totals.

    const [
      totalEvents,
      publishedEvents,
      totalRsvps,
      confirmedRsvps,
      declinedRsvps,
      upcomingEvents,
      recentEvents
    ] = await Promise.all([
      prisma.event.count({ where: whereClause }),
      prisma.event.count({ 
        where: { ...whereClause, status: 'PUBLISHED' } 
      }),
      prisma.rSVP.count({
        where: rsvpScope
      }),
      prisma.rSVP.count({ where: { ...rsvpScope, status: 'CONFIRMED' } }),
      prisma.rSVP.count({ where: { ...rsvpScope, status: 'DECLINED' } }),
      prisma.event.count({ where: { ...whereClause, status: 'PUBLISHED', OR: [
        { endDate: { gte: new Date() } },
        { endDate: null, startDate: { gte: new Date() } },
      ] } }),
      prisma.event.findMany({
        where: whereClause,
        include: {
          _count: {
            select: { rsvps: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      })
    ]);

    return NextResponse.json({
      totalEvents,
      publishedEvents,
      totalRsvps,
      confirmedRsvps,
      declinedRsvps,
      upcomingEvents,
      recentEvents,
    });
  } catch (error : any) {
    logServerError('dashboard.stats', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
