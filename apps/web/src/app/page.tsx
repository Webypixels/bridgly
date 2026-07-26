import Link from "next/link";
import { APP_NAME, APP_REGION, DEFAULT_CITY, LIABILITY_COPY } from "@webypixels/shared";
import { prisma } from "@/lib/prisma";
import { bridgePriceForService, formatPrice } from "@/lib/pricing";
import { getPlatformSettings } from "@/lib/platform";

export default async function HomePage() {
  const settings = await getPlatformSettings();
  const feePercent = settings.bridgeFeePercent;

  const [categories, featuredRows, stats] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { services: true } } },
    }),
    prisma.service.findMany({
      where: { active: true, featured: true },
      take: 6,
      include: {
        category: true,
        provider: { include: { user: { select: { name: true } } } },
      },
      orderBy: [{ featuredOrder: "asc" }, { provider: { ratingAvg: "desc" } }],
    }),
    Promise.all([
      prisma.service.count({ where: { active: true } }),
      prisma.providerProfile.count({ where: { verified: true } }),
      prisma.booking.count({ where: { status: "COMPLETED" } }),
    ]),
  ]);

  const featured =
    featuredRows.length > 0
      ? featuredRows.slice(0, 3)
      : await prisma.service.findMany({
          where: { active: true },
          take: 3,
          include: {
            category: true,
            provider: { include: { user: { select: { name: true } } } },
          },
          orderBy: { provider: { ratingAvg: "desc" } },
        });

  const [serviceCount, verifiedProviders, completedJobs] = stats;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-ink-900/10 bg-gradient-to-br from-mist-50 via-white to-brass-100/30">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="animate-rise">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brass-600">
                {settings.heroEyebrow}
              </p>
              <p className="mt-4 font-display text-5xl leading-[0.92] tracking-tight text-ink-950 sm:text-7xl">
                {APP_NAME}
              </p>
              <h1 className="mt-5 max-w-xl text-balance text-2xl font-semibold leading-snug text-ink-800 sm:text-4xl">
                {settings.heroTitle}
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-700/85 sm:text-lg">
                {settings.heroSubtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/services"
                  className="rounded-md bg-ink-900 px-5 py-3 text-sm font-semibold text-mist-50 shadow-lift transition hover:bg-ink-800"
                >
                  Browse services
                </Link>
                <Link
                  href="/register"
                  className="rounded-md border border-ink-900/15 bg-white/70 px-5 py-3 text-sm font-semibold text-ink-900 backdrop-blur transition hover:bg-white"
                >
                  Join as provider
                </Link>
              </div>
              <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
                {[
                  { label: "Services", value: serviceCount },
                  { label: "Verified pros", value: verifiedProviders },
                  { label: "Jobs done", value: completedJobs },
                ].map((item) => (
                  <div key={item.label} className="border border-ink-900/10 bg-white/70 p-3 text-center">
                    <p className="font-display text-2xl text-ink-950">{item.value}</p>
                    <p className="text-xs uppercase tracking-[0.14em] text-ink-600">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="animate-rise-delay relative min-h-[360px] overflow-hidden bg-ink-900 text-mist-50 shadow-lift sm:min-h-[460px]">
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-brass-500/20 blur-2xl" />
              <div className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-emerald-400/10 blur-2xl" />
              <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass-300">
                    {APP_REGION}
                  </p>
                  <p className="mt-4 font-display text-3xl leading-tight sm:text-4xl">
                    Two paths. One trusted marketplace in {DEFAULT_CITY}.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="border border-white/15 bg-white/5 p-4 backdrop-blur">
                    <p className="text-sm font-semibold text-brass-300">Bridge</p>
                    <p className="mt-2 text-sm leading-relaxed text-mist-200/90">
                      Fixed price through {APP_NAME}. We assign, track, and stand behind the job.
                    </p>
                  </div>
                  <div className="border border-white/15 bg-white/5 p-4 backdrop-blur">
                    <p className="text-sm font-semibold text-brass-300">Direct</p>
                    <p className="mt-2 text-sm leading-relaxed text-mist-200/90">
                      Contact the provider and agree their rate yourself.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div>
          <h2 className="font-display text-3xl text-ink-950">Browse by category</h2>
          <p className="mt-2 text-ink-700/80">Trusted work across {APP_REGION}.</p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/services?category=${cat.slug}`}
              className="group border border-ink-900/10 bg-white/70 p-5 shadow-lift transition hover:-translate-y-1 hover:border-brass-500/40"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">
                {cat._count.services} listed
              </p>
              <p className="mt-2 text-lg font-semibold text-ink-950">{cat.name}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-700/75">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass-600">
              Hand-picked by {APP_NAME}
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink-950">Featured Bridge prices</h2>
          </div>
          <Link href="/services" className="text-sm font-semibold text-ink-800 underline">
            View all services
          </Link>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {featured.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.id}`}
              className="group overflow-hidden border border-ink-900/10 bg-white/80 shadow-lift transition hover:-translate-y-1 hover:border-brass-500/50"
            >
              <div className="h-2 bg-gradient-to-r from-brass-500 to-ink-900" />
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600">
                  {service.category.name}
                </p>
                <p className="mt-2 text-xl font-semibold text-ink-950 group-hover:text-ink-800">
                  {service.title}
                </p>
                <p className="mt-2 text-sm text-ink-700/80">{service.provider.user.name}</p>
                <p className="mt-4 font-display text-2xl text-ink-900">
                  {formatPrice(
                    bridgePriceForService(service.priceCents, service.bridgeFeePercent, feePercent)
                      .totalCents
                  )}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="border border-ink-900/10 bg-ink-900 p-6 text-mist-50 sm:p-8">
            <h3 className="font-display text-2xl text-brass-300">{LIABILITY_COPY.bridge.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist-200/90">
              {LIABILITY_COPY.bridge.summary}
            </p>
          </div>
          <div className="border border-ink-900/10 bg-white/70 p-6 sm:p-8">
            <h3 className="font-display text-2xl text-ink-950">{LIABILITY_COPY.direct.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-700/85">
              {LIABILITY_COPY.direct.summary}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
