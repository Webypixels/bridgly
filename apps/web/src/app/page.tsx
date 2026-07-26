import Link from "next/link";
import { LIABILITY_COPY, BRIDGE_FEE_PERCENT } from "@bridgely/shared";
import { prisma } from "@/lib/prisma";
import { priceLabel } from "@/lib/pricing";

export default async function HomePage() {
  const [categories, featured] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { services: true } } },
    }),
    prisma.service.findMany({
      where: { active: true },
      take: 3,
      include: {
        category: true,
        provider: { include: { user: { select: { name: true } } } },
      },
      orderBy: { provider: { ratingAvg: "desc" } },
    }),
  ]);

  return (
    <div>
      <section className="relative mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
        <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="animate-rise">
            <p className="font-display text-5xl leading-[0.95] tracking-tight text-ink-950 sm:text-7xl">
              Bridgely
            </p>
            <h1 className="mt-5 max-w-xl text-balance text-2xl font-semibold leading-snug text-ink-800 sm:text-3xl">
              Local pros on your terms — book the bridge, or go direct.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-700/85 sm:text-lg">
              See services and prices, then choose: we assign and stand behind the job, or you
              contact the person yourself.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/services"
                className="rounded-md bg-ink-900 px-5 py-3 text-sm font-semibold text-mist-50 shadow-lift transition hover:bg-ink-800"
              >
                Browse services
              </Link>
              <Link
                href="/how-it-works"
                className="rounded-md border border-ink-900/15 bg-white/50 px-5 py-3 text-sm font-semibold text-ink-900 backdrop-blur transition hover:bg-white/80"
              >
                Compare paths
              </Link>
            </div>
          </div>

          <div className="animate-rise-delay relative min-h-[320px] overflow-hidden rounded-none bg-ink-900 text-mist-50 shadow-lift sm:min-h-[420px]">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgba(212,174,99,0.35), transparent 45%), url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.06\"%3E%3Cpath d=\"M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')",
              }}
            />
            <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass-300">
                  Two clear paths
                </p>
                <p className="mt-4 font-display text-3xl leading-tight text-mist-50 sm:text-4xl">
                  We connect. You decide how far we go.
                </p>
              </div>
              <div className="animate-drift grid gap-3 sm:grid-cols-2">
                <div className="border border-white/15 bg-white/5 p-4 backdrop-blur">
                  <p className="text-sm font-semibold text-brass-300">Bridge</p>
                  <p className="mt-2 text-sm leading-relaxed text-mist-200/90">
                    We assign a provider, take payment, and cover Bridge jobs within our terms.
                  </p>
                </div>
                <div className="border border-white/15 bg-white/5 p-4 backdrop-blur">
                  <p className="text-sm font-semibold text-brass-300">Direct</p>
                  <p className="mt-2 text-sm leading-relaxed text-mist-200/90">
                    Contact them yourself. We’re a directory only — not liable for damage or quality.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl text-ink-950">Categories</h2>
            <p className="mt-2 text-ink-700/80">Priced local work, ready to book or contact.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/services?category=${cat.slug}`}
              className="group border border-ink-900/10 bg-white/55 p-5 transition hover:-translate-y-0.5 hover:border-ink-900/25 hover:bg-white/90"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600">
                {cat._count.services} listed
              </p>
              <p className="mt-2 text-lg font-semibold text-ink-950 group-hover:text-ink-800">
                {cat.name}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-700/75">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="font-display text-3xl text-ink-950">Featured prices</h2>
        <p className="mt-2 text-ink-700/80">
          Bridge bookings include a {BRIDGE_FEE_PERCENT}% platform fee. Direct has no Bridgely fee.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {featured.map((service) => (
            <Link
              key={service.id}
              href={`/services/${service.id}`}
              className="border border-ink-900/10 bg-white/60 p-5 transition hover:border-brass-500/50 hover:bg-white"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600">
                {service.category.name}
              </p>
              <p className="mt-2 text-xl font-semibold text-ink-950">{service.title}</p>
              <p className="mt-2 text-sm text-ink-700/80">{service.provider.user.name}</p>
              <p className="mt-4 font-display text-2xl text-ink-900">
                {priceLabel(service.priceCents, service.priceUnit)}
              </p>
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
