import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BRIDGE_PRICE_HINT,
  DIRECT_PRICE_HINT,
  DIRECT_PRICE_LABEL,
  LIABILITY_COPY,
} from "@webypixels/shared";
import { prisma } from "@/lib/prisma";
import { bridgePriceForService, formatPrice } from "@/lib/pricing";
import { getPlatformSettings } from "@/lib/platform";
import { getSession } from "@/lib/auth";
import { BookingChooser } from "@/components/BookingChooser";
import { ProviderReviews } from "@/components/reviews/ProviderReviews";
import { StarRating } from "@/components/reviews/StarRating";

type Props = { params: Promise<{ id: string }> };

export default async function ServiceDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await getSession();
  const service = await prisma.service.findUnique({
    where: { id },
    include: {
      category: true,
      provider: {
        include: {
          user: { select: { name: true } },
          services: {
            where: { active: true, NOT: { id } },
            include: { category: true },
            take: 3,
          },
        },
      },
    },
  });

  if (!service) notFound();

  const [settings, providerReviews] = await Promise.all([
    getPlatformSettings(),
    prisma.review.findMany({
      where: { booking: { providerId: service.providerId, path: "BRIDGE" } },
      include: {
        author: { select: { name: true } },
        booking: { select: { service: { select: { title: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const { totalCents: total } = bridgePriceForService(
    service.priceCents,
    service.bridgeFeePercent,
    settings.bridgeFeePercent
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/services" className="text-sm font-medium text-ink-700 hover:text-ink-950">
        ← All services
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">
            {service.category.name}
          </p>
          <h1 className="mt-2 font-display text-4xl text-ink-950">{service.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-700/85">{service.description}</p>

          <div className="mt-8 border border-ink-900/10 bg-white/65 p-5">
            <p className="text-sm font-semibold text-ink-950">{service.provider.user.name}</p>
            <p className="mt-1 text-sm text-ink-700">
              {service.provider.city} · {service.provider.areas}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-700/85">{service.provider.bio}</p>
            <p className="mt-3 text-sm text-ink-700">
              <StarRating
                value={Math.round(service.provider.ratingAvg)}
                readOnly
                size="sm"
              />{" "}
              <span className="ml-1 font-semibold">{service.provider.ratingAvg.toFixed(1)}</span> ·{" "}
              {service.provider.ratingCount} reviews
              {service.provider.verified ? " · Verified" : ""}
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="border border-ink-900/10 bg-ink-900 p-5 text-mist-50">
              <p className="text-xs uppercase tracking-[0.16em] text-brass-300">Bridge price</p>
              <p className="mt-2 font-display text-3xl">{formatPrice(total)}</p>
              <p className="mt-2 text-sm text-mist-200/80">{BRIDGE_PRICE_HINT}</p>
            </div>
            <div className="border border-ink-900/10 bg-white/70 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-ink-600">Direct contact</p>
              <p className="mt-2 font-display text-3xl text-ink-950">{DIRECT_PRICE_LABEL}</p>
              <p className="mt-2 text-sm text-ink-700/80">{DIRECT_PRICE_HINT}</p>
            </div>
          </div>
        </div>

        <div>
          <BookingChooser
            serviceId={service.id}
            serviceTitle={service.title}
            bridgeTotalLabel={formatPrice(total)}
            isLoggedIn={Boolean(session)}
            isCustomer={session?.role === "CUSTOMER"}
            bridgeCopy={LIABILITY_COPY.bridge}
            directCopy={LIABILITY_COPY.direct}
          />
        </div>
      </div>

      <ProviderReviews
        ratingAvg={service.provider.ratingAvg}
        ratingCount={service.provider.ratingCount}
        reviews={providerReviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          authorName: r.author.name,
          serviceTitle: r.booking.service.title,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
