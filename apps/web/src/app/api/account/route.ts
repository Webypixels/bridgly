import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  getSession,
  setSessionCookie,
  unauthorized,
  verifyPassword,
  hashPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const patchSchema = z
  .object({
    name: z.string().min(2).max(80).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(6).max(30).nullable().optional(),
    currentPassword: z.string().min(6).optional(),
    newPassword: z.string().min(6).optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    { message: "Current password is required to set a new password", path: ["currentPassword"] }
  );

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  });

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ account: user });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  try {
    const body = patchSchema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (body.email) {
      const email = body.email.toLowerCase();
      const taken = await prisma.user.findFirst({
        where: { email, NOT: { id: session.id } },
      });
      if (taken) {
        return NextResponse.json({ error: "Email already in use" }, { status: 409 });
      }
    }

    if (body.newPassword) {
      const valid = await verifyPassword(body.currentPassword!, user.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
    }

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.email !== undefined ? { email: body.email.toLowerCase() } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.newPassword ? { passwordHash: await hashPassword(body.newPassword) } : {}),
      },
      select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
    });

    const token = await createSessionToken({
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
    });
    await setSessionCookie(token);

    return NextResponse.json({ account: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const message = error.errors[0]?.message ?? "Invalid input";
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
