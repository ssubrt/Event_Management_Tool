import { logServerError } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { EventStatus } from '@prisma/client';

// Force dynamic rendering
export const dynamic = 'force-dynamic';


export async function GET(request: NextRequest) {
  try {
    const page = Number(request.nextUrl.searchParams.get('page') ?? 1);
    const search = request.nextUrl.searchParams.get('search')?.trim() ?? '';
    if (!Number.isInteger(page) || page < 1 || search.length > 100) return NextResponse.json({ error: 'Invalid query' }, { status: 400 });

    // Only get published and public events
    const where = {
      OR: [
        { endDate: { gte: new Date() } },
        { endDate: null, startDate: { gte: new Date() } },
      ],
      isPublic: true,
      status: EventStatus.PUBLISHED,
      ...(search ? { AND: [{ OR: [
        { title: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
        { location: { contains: search, mode: 'insensitive' as const } },
      ] }] } : {}),
    };
    
    
    const [events, total] = await Promise.all([prisma.event.findMany({
        where,
        include: {
          creator: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: { rsvps: { where: { status: 'CONFIRMED' } } },
          },
        },
        orderBy: { startDate: 'asc' },
        skip: (page - 1) * 12,
        take: 12,
      }), prisma.event.count({ where })]);

    return NextResponse.json({
      events, pagination: { page, total, pages: Math.ceil(total / 12) }
    });
  } catch (error :any) {
    logServerError('public_events.list', error);
    return NextResponse.json(
      { error: 'Failed to fetch public events' },
      { status: 500 }
    );
  }
}
