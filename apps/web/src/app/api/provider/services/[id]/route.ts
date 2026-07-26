import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  categoryId: z.string().min(1).optional(),
  title: z.string().min(3).max(120).optional(),
  description: z.string().min(10).max(800).optional(),
  priceCents: z.number().int().min(10000).optional(),
  priceUnit: z.enum(["FIXED", "HOURLY", "VISIT"]).optional(),
  active: z.boolean().optional(),
});

async function assertOwnership(serviceId: string, userId: string) {
  const profile = await prisma.providerProfile.findUnique({ where: { userId } });
  if (!profile) return null;
  const service = await prisma.service.findFirst({
    where: { id: serviceId, providerId: profile.id },
  });
  return service;
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "PROVIDER") return forbidden();

  const { id } = await params;

  try {
    const body = patchSchema.parse(await req.json());
    const owned = await assertOwnership(id, session.id);
    if (!owned) return forbidden();

    const service = await prisma.service.update({
      where: { id },
      data: body,
      include: { category: true },
    });
    return NextResponse.json({ service });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid service data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "PROVIDER") return forbidden();

  const { id } = await params;
  const owned = await assertOwnership(id, session.id);
  if (!owned) return forbidden();

  await prisma.service.update({
    where: { id },
    data: { active: false, featured: false },
  });

  return NextResponse.json({ ok: true });
}
