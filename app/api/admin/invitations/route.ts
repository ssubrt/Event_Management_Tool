import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { AccountTokenPurpose, UserRole } from "@prisma/client";
import { z } from "zod";
import { requireAuth, unauthorized, forbidden } from "@/lib/auth-server";
import { hashPassword } from "@/lib/auth-utils";
import { readJsonBody, bodyErrorResponse } from "@/lib/request-json";
import { prisma } from "@/lib/prisma";
import { logServerError } from "@/lib/logger";

const schema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),
  role: z.nativeEnum(UserRole),
});

export async function POST(request: NextRequest) {
  try {
    const actor = await requireAuth(request);
    if (!actor) return unauthorized();
    if (actor.role !== UserRole.ADMIN) return forbidden();
    let input: z.infer<typeof schema>;
    try {
      input = schema.parse(await readJsonBody(request, 4096));
    } catch (error) {
      return (
        bodyErrorResponse(error) ??
        NextResponse.json({ error: "Invalid invitation" }, { status: 400 })
      );
    }
    if (await prisma.user.findUnique({ where: { email: input.email } }))
      return NextResponse.json(
        { error: "This email already has an account" },
        { status: 409 },
      );
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const password = await hashPassword(randomBytes(32).toString("hex"));
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email: input.email, role: input.role, password } });
      await tx.accountToken.create({
        data: {
          userId: user.id,
          purpose: AccountTokenPurpose.INVITATION,
          tokenHash,
          expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
        },
      });
      await tx.auditLog.create({
        data: { actorId: actor.id, subjectId: user.id, action: "USER_INVITED", after: input.role },
      });
    });

    const inviteUrl = new URL("/auth/invite", request.nextUrl.origin);
    inviteUrl.searchParams.set("token", token);
    return NextResponse.json(
      { inviteUrl: inviteUrl.toString() },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    logServerError("admin.invitation", error);
    return NextResponse.json(
      { error: "Failed to create invitation" },
      { status: 500 },
    );
  }
}
