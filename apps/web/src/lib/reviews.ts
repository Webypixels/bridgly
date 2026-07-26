import { prisma } from "@/lib/prisma";

/** Recompute cached ratingAvg / ratingCount from Bridge job reviews. */
export async function recalculateProviderRating(providerId: string) {
  const reviews = await prisma.review.findMany({
    where: {
      booking: {
        providerId,
        path: "BRIDGE",
        status: "COMPLETED",
      },
    },
    select: { rating: true },
  });

  const ratingCount = reviews.length;
  const ratingAvg =
    ratingCount === 0
      ? 0
      : Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount) * 10) / 10;

  await prisma.providerProfile.update({
    where: { id: providerId },
    data: { ratingAvg, ratingCount },
  });

  return { ratingAvg, ratingCount };
}

export function starLabel(rating: number) {
  return `${rating.toFixed(1)}`;
}
