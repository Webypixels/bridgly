import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "ADMIN") return forbidden();

  const [users, providers, bookings, services] = await Promise.all([
    prisma.user.count(),
    prisma.providerProfile.count(),
    prisma.booking.groupBy({ by: ["path", "status"], _count: true }),
    prisma.service.count({ where: { active: true } }),
  ]);

  const pendingBridge = await prisma.booking.findMany({
    where: { path: "BRIDGE", status: { in: ["PENDING", "DISPUTED"] } },
    include: {
      service: true,
      customer: { select: { name: true, email: true, phone: true } },
      provider: { include: { user: { select: { name: true } } } },
    },
    orderBy: { createdAt: "asc" },
  });

  const allProviders = await prisma.providerProfile.findMany({
    include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    orderBy: { ratingAvg: "desc" },
  });

  return NextResponse.json({
    stats: { users, providers, services, bookings },
    pendingBridge,
    providers: allProviders,
  });
}
