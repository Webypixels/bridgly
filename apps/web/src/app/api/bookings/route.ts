import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bridgeFeeCents, bridgeTotalCents } from "@/lib/pricing";

const createSchema = z.object({
  serviceId: z.string().min(1),
  path: z.enum(["BRIDGE", "DIRECT"]),
  address: z.string().min(5),
  city: z.string().min(2),
  notes: z.string().optional(),
  liabilityAccepted: z.literal(true),
  scheduledFor: z.string().datetime().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();

  if (session.role === "ADMIN") {
    const bookings = await prisma.booking.findMany({
      include: bookingInclude,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ bookings });
  }

  if (session.role === "PROVIDER") {
    const profile = await prisma.providerProfile.findUnique({
      where: { userId: session.id },
    });
    if (!profile) return NextResponse.json({ bookings: [] });
    const bookings = await prisma.booking.findMany({
      where: {
        OR: [
          { providerId: profile.id },
          { path: "BRIDGE", status: "PENDING", providerId: null },
        ],
      },
      include: bookingInclude,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ bookings });
  }

  const bookings = await prisma.booking.findMany({
    where: { customerId: session.id },
    include: bookingInclude,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Only customers can create bookings" }, { status: 403 });
  }

  try {
    const body = createSchema.parse(await req.json());
    const service = await prisma.service.findUnique({
      where: { id: body.serviceId },
      include: { provider: { include: { user: true } } },
    });
    if (!service || !service.active) {
      return NextResponse.json({ error: "Service not available" }, { status: 404 });
    }

    const subtotalCents = service.priceCents;
    const feeCents = body.path === "BRIDGE" ? bridgeFeeCents(subtotalCents) : 0;
    const totalCents = body.path === "BRIDGE" ? bridgeTotalCents(subtotalCents) : subtotalCents;

    const booking = await prisma.booking.create({
      data: {
        customerId: session.id,
        providerId: service.providerId,
        serviceId: service.id,
        path: body.path,
        status: body.path === "DIRECT" ? "COMPLETED" : "ASSIGNED",
        address: body.address,
        city: body.city,
        notes: body.notes,
        subtotalCents,
        feeCents,
        totalCents,
        liabilityAccepted: true,
        contactRevealed: body.path === "DIRECT",
        scheduledFor: body.scheduledFor ? new Date(body.scheduledFor) : null,
      },
      include: bookingInclude,
    });

    const contact =
      body.path === "DIRECT"
        ? {
            name: service.provider.user.name,
            phone: service.provider.user.phone,
            email: service.provider.user.email,
          }
        : null;

    return NextResponse.json({ booking, contact }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid booking details", details: error.flatten() }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Could not create booking" }, { status: 500 });
  }
}

const bookingInclude = {
  service: { include: { category: true } },
  customer: { select: { id: true, name: true, email: true, phone: true } },
  provider: {
    include: {
      user: { select: { id: true, name: true, phone: true, email: true } },
    },
  },
} as const;
