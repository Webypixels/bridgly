import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { BookingStatus } from "@prisma/client";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  status: z
    .enum(["PENDING", "ASSIGNED", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "DISPUTED"])
    .optional(),
  providerId: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest, { params }: Params) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  const { id } = await params;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      service: { include: { category: true } },
      customer: { select: { id: true, name: true, email: true, phone: true } },
      provider: {
        include: { user: { select: { id: true, name: true, phone: true, email: true } } },
      },
    },
  });
  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const profile =
    session.role === "PROVIDER"
      ? await prisma.providerProfile.findUnique({ where: { userId: session.id } })
      : null;

  const allowed =
    session.role === "ADMIN" ||
    booking.customerId === session.id ||
    (profile && booking.providerId === profile.id);

  if (!allowed) return forbidden();

  const hideContact =
    booking.path === "BRIDGE" &&
    session.role === "CUSTOMER" &&
    !["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(booking.status);

  return NextResponse.json({
    booking: {
      ...booking,
      provider: booking.provider
        ? {
            ...booking.provider,
            user: hideContact
              ? { id: booking.provider.user.id, name: booking.provider.user.name, phone: null, email: null }
              : booking.provider.user,
          }
        : null,
    },
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  const { id } = await params;

  try {
    const body = patchSchema.parse(await req.json());
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (session.role === "ADMIN") {
      const updated = await prisma.booking.update({
        where: { id },
        data: {
          ...(body.status ? { status: body.status as BookingStatus } : {}),
          ...(body.providerId ? { providerId: body.providerId, status: body.status ?? "ASSIGNED" } : {}),
          ...(body.notes !== undefined ? { notes: body.notes } : {}),
        },
        include: {
          service: true,
          provider: { include: { user: true } },
          customer: true,
        },
      });
      return NextResponse.json({ booking: updated });
    }

    if (session.role === "PROVIDER") {
      const profile = await prisma.providerProfile.findUnique({ where: { userId: session.id } });
      if (!profile || booking.providerId !== profile.id) return forbidden();
      if (!body.status || !["ACCEPTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].includes(body.status)) {
        return NextResponse.json({ error: "Invalid status transition" }, { status: 400 });
      }
      if (booking.path !== "BRIDGE") {
        return NextResponse.json({ error: "Direct jobs are not managed in-app" }, { status: 400 });
      }
      const updated = await prisma.booking.update({
        where: { id },
        data: { status: body.status as BookingStatus },
      });
      return NextResponse.json({ booking: updated });
    }

    if (session.role === "CUSTOMER" && booking.customerId === session.id) {
      if (body.status === "CANCELLED" && ["PENDING", "ASSIGNED"].includes(booking.status)) {
        const updated = await prisma.booking.update({
          where: { id },
          data: { status: "CANCELLED" },
        });
        return NextResponse.json({ booking: updated });
      }
      if (body.status === "DISPUTED" && booking.path === "BRIDGE" && booking.status === "COMPLETED") {
        const updated = await prisma.booking.update({
          where: { id },
          data: { status: "DISPUTED" },
        });
        return NextResponse.json({ booking: updated });
      }
      return NextResponse.json({ error: "Invalid update" }, { status: 400 });
    }

    return forbidden();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
