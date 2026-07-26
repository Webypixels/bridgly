import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  categoryId: z.string().min(1),
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(800),
  priceCents: z.number().int().min(10000),
  priceUnit: z.enum(["FIXED", "HOURLY", "VISIT"]),
});

async function getProviderProfile(userId: string) {
  return prisma.providerProfile.findUnique({ where: { userId } });
}

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "PROVIDER") return forbidden();

  const profile = await getProviderProfile(session.id);
  if (!profile) return NextResponse.json({ services: [] });

  const services = await prisma.service.findMany({
    where: { providerId: profile.id },
    include: { category: true },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "PROVIDER") return forbidden();

  try {
    const body = createSchema.parse(await req.json());
    const profile = await getProviderProfile(session.id);
    if (!profile) return NextResponse.json({ error: "Complete your profile first" }, { status: 400 });

    const category = await prisma.category.findUnique({ where: { id: body.categoryId } });
    if (!category) return NextResponse.json({ error: "Invalid category" }, { status: 400 });

    const service = await prisma.service.create({
      data: {
        providerId: profile.id,
        categoryId: body.categoryId,
        title: body.title,
        description: body.description,
        priceCents: body.priceCents,
        priceUnit: body.priceUnit,
      },
      include: { category: true },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid service data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not create service" }, { status: 500 });
  }
}
