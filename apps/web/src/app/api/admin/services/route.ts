import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "ADMIN") return forbidden();

  const services = await prisma.service.findMany({
    include: {
      category: true,
      provider: { include: { user: { select: { name: true } } } },
    },
    orderBy: [{ featured: "desc" }, { featuredOrder: "asc" }, { title: "asc" }],
  });

  return NextResponse.json({ services });
}

const patchSchema = z.object({
  serviceId: z.string().min(1),
  featured: z.boolean().optional(),
  featuredOrder: z.number().int().min(0).max(99).optional(),
  active: z.boolean().optional(),
  bridgeFeePercent: z.number().int().min(0).max(50).nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "ADMIN") return forbidden();

  try {
    const body = patchSchema.parse(await req.json());
    const { serviceId, ...data } = body;
    const service = await prisma.service.update({
      where: { id: serviceId },
      data,
      include: {
        category: true,
        provider: { include: { user: { select: { name: true } } } },
      },
    });
    return NextResponse.json({ service });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
