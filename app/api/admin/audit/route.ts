import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireAuth, unauthorized, forbidden } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return unauthorized();
  if (user.role !== UserRole.ADMIN) return forbidden();
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  const ids = Array.from(
    new Set(logs.flatMap((item) => [item.actorId, item.subjectId])),
  );
  const users = await prisma.user.findMany({
    where: { id: { in: ids } },
    select: { id: true, email: true },
  });
  const emails = new Map(users.map((item) => [item.id, item.email]));
  return NextResponse.json({
    logs: logs.map((item) => ({
      id: item.id,
      action: item.action,
      actor: emails.get(item.actorId) ?? "Deleted user",
      subject: emails.get(item.subjectId) ?? "Deleted user",
      before: item.before,
      after: item.after,
      createdAt: item.createdAt,
    })),
  });
}
