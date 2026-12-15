import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireAuth, unauthorized, forbidden } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();
  if (user.role !== UserRole.ADMIN) return forbidden();

  const page = Number(request.nextUrl.searchParams.get("page") ?? 1);
  const search = request.nextUrl.searchParams.get("search")?.trim() ?? "";
  if (!Number.isInteger(page) || page < 1 || search.length > 100)
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  const where: Prisma.UserWhereInput = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { events: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * 20,
      take: 20,
    }),
    prisma.user.count({ where }),
  ]);
  return NextResponse.json({
    users,
    pagination: { page, total, pages: Math.ceil(total / 20) },
  });
}
