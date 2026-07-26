import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const service = await prisma.service.findUnique({
    where: { id },
    include: {
      category: true,
      provider: {
        include: {
          user: { select: { id: true, name: true, phone: true, email: true } },
          services: {
            where: { active: true },
            include: { category: true },
          },
        },
      },
    },
  });

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  return NextResponse.json({
    service: {
      ...service,
      provider: {
        ...service.provider,
        // Hide direct contact until Direct path acknowledgment
        user: {
          id: service.provider.user.id,
          name: service.provider.user.name,
          phone: null as string | null,
          email: null as string | null,
        },
      },
    },
  });
}
