import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "PROVIDER") return forbidden();

  const profile = await prisma.providerProfile.findUnique({
    where: { userId: session.id },
    include: {
      services: { include: { category: true }, orderBy: { title: "asc" } },
      bookings: {
        where: { path: "BRIDGE" },
        include: {
          service: true,
          customer: { select: { name: true, phone: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!profile) return NextResponse.json({ error: "Provider profile missing" }, { status: 404 });
  return NextResponse.json({ profile });
}
