import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const city = searchParams.get("city");
  const q = searchParams.get("q");

  const services = await prisma.service.findMany({
    where: {
      active: true,
      ...(category ? { category: { slug: category } } : {}),
      ...(city
        ? { provider: { city: { contains: city } } }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
              { provider: { user: { name: { contains: q } } } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      provider: {
        include: {
          user: { select: { id: true, name: true, phone: true } },
        },
      },
    },
    orderBy: [{ provider: { ratingAvg: "desc" } }, { priceCents: "asc" }],
  });

  return NextResponse.json({ services });
}
