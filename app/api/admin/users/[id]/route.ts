import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireAuth, unauthorized, forbidden } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { readJsonBody, bodyErrorResponse } from "@/lib/request-json";

const schema = z.object({ role: z.nativeEnum(UserRole) });

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const actor = await requireAuth(request);
  if (!actor) return unauthorized();
  if (actor.role !== UserRole.ADMIN) return forbidden();

  let input: z.infer<typeof schema>;
  try {
    input = schema.parse(await readJsonBody(request, 4096));
  } catch (error) {
    return (
      bodyErrorResponse(error) ??
      NextResponse.json({ error: "Invalid role" }, { status: 400 })
    );
  }

  if (actor.id === params.id && input.role !== UserRole.ADMIN) {
    return NextResponse.json(
      { error: "You cannot remove your own Admin role" },
      { status: 409 },
    );
  }
  const target = await prisma.user.findUnique({
    where: { id: params.id },
    select: { id: true },
  });
  if (!target)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  const user = await prisma.$transaction(async (tx) => {
    const before = await tx.user.findUnique({
      where: { id: params.id },
      select: { role: true },
    });
    if (!before) return null;
    const updated = await tx.user.update({
      where: { id: params.id },
      data: { role: input.role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { events: true } },
      },
    });
    if (before.role !== input.role)
      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          subjectId: params.id,
          action: "USER_ROLE_CHANGED",
          before: before.role,
          after: input.role,
        },
      });
    return updated;
  });
  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ user });
}
