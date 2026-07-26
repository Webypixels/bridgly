import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recalculateProviderRating } from "@/lib/reviews";

type Params = { params: Promise<{ id: string }> };

const createSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(3).max(500),
});

export async function POST(req: NextRequest, { params }: Params) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "CUSTOMER") return forbidden("Only customers can leave reviews");

  const { id: bookingId } = await params;

  try {
    const body = createSchema.parse(await req.json());

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { reviews: true },
    });

    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    if (booking.customerId !== session.id) return forbidden();
    if (booking.path !== "BRIDGE") {
      return NextResponse.json({ error: "Only Bridge jobs can be reviewed" }, { status: 400 });
    }
    if (booking.status !== "COMPLETED") {
      return NextResponse.json({ error: "You can review after the job is completed" }, { status: 400 });
    }
    if (!booking.providerId) {
      return NextResponse.json({ error: "No provider assigned to this job" }, { status: 400 });
    }
    if (booking.reviews.length > 0) {
      return NextResponse.json({ error: "You already reviewed this job" }, { status: 409 });
    }

    const review = await prisma.review.create({
      data: {
        bookingId,
        authorId: session.id,
        rating: body.rating,
        comment: body.comment.trim(),
      },
      include: {
        author: { select: { name: true } },
        booking: {
          select: {
            service: { select: { title: true } },
          },
        },
      },
    });

    const { ratingAvg, ratingCount } = await recalculateProviderRating(booking.providerId);

    return NextResponse.json({ review, providerRating: { ratingAvg, ratingCount } }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid review", details: error.flatten() }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not submit review" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { id: bookingId } = await params;

  const review = await prisma.review.findUnique({
    where: { bookingId },
    include: { author: { select: { name: true } } },
  });

  if (!review) return NextResponse.json({ review: null });
  return NextResponse.json({ review });
}
