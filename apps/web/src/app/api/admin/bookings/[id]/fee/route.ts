import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pricingForBridge } from "@/lib/platform";

const patchSchema = z.object({
  feePercent: z.number().int().min(0).max(50),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "ADMIN") return forbidden();

  const { id } = await params;

  try {
    const body = patchSchema.parse(await req.json());
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (booking.path !== "BRIDGE") {
      return NextResponse.json({ error: "Fee only applies to Bridge jobs" }, { status: 400 });
    }

    const pricing = pricingForBridge(booking.subtotalCents, body.feePercent);
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        feePercent: pricing.feePercent,
        feeCents: pricing.feeCents,
        totalCents: pricing.totalCents,
      },
      include: {
        service: true,
        customer: { select: { name: true, email: true } },
        provider: { include: { user: { select: { name: true } } } },
      },
    });

    return NextResponse.json({ booking: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid fee percent" }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
