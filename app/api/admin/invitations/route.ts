import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { AccountTokenPurpose, UserRole } from "@prisma/client";
import { z } from "zod";
import { requireAuth, unauthorized, forbidden } from "@/lib/auth-server";
import { hashPassword } from "@/lib/auth-utils";
import {
  AccountEmailDeliveryError,
  createAccountToken,
  emailConfigured,
  sendAccountEmail,
} from "@/lib/account-email";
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
    if (!emailConfigured())
      return NextResponse.json(
        { error: "Email delivery is not configured" },
        { status: 503 },
      );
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
    const user = await prisma.user.create({
      data: {
        email: input.email,
        role: input.role,
        password: await hashPassword(randomBytes(32).toString("hex")),
      },
    });
    const token = await createAccountToken(
      user.id,
      AccountTokenPurpose.INVITATION,
      72,
    );
    try {
      await sendAccountEmail(
        input.email,
        AccountTokenPurpose.INVITATION,
        token.token,
        `invite/${token.id}`,
      );
    } catch (error) {
      await prisma.user.delete({ where: { id: user.id } });
      logServerError("admin.invitation.email", error);
      if (error instanceof AccountEmailDeliveryError) {
        const detail = error.providerMessage ? ` ${error.providerMessage}` : "";
        return NextResponse.json(
          {
            error: `Email provider rejected the invitation (HTTP ${error.status}).${detail} Check the Resend API key and sender domain.`,
          },
          { status: 502 },
        );
      }
      return NextResponse.json(
        {
          error:
            "Could not send invitation email. Check email provider configuration.",
        },
        { status: 502 },
      );
    }
    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        subjectId: user.id,
        action: "USER_INVITED",
        after: input.role,
      },
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    logServerError("admin.invitation", error);
    return NextResponse.json(
      { error: "Failed to create invitation" },
      { status: 500 },
    );
  }
}
