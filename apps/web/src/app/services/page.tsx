import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { priceLabel } from "@/lib/pricing";

type Props = {
  searchParams: Promise<{ category?: string; q?: string; city?: string }>;
};

export default async function ServicesPage({ searchParams }: Props) {
  const params = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  const services = await prisma.service.findMany({
    where: {
      active: true,
      ...(params.category ? { category: { slug: params.category } } : {}),
      ...(params.city ? { provider: { city: { contains: params.city } } } : {}),
      ...(params.q
        ? {
            OR: [
              { title: { contains: params.q } },
              { description: { contains: params.q } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      provider: {
        include: { user: { select: { name: true } } },
      },
    },
    orderBy: [{ provider: { ratingAvg: "desc" } }, { priceCents: "asc" }],
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl text-ink-950">Services & prices</h1>
      <p className="mt-2 max-w-2xl text-ink-700/85">
        Every listing shows an estimate. Choose Bridge for assignment and coverage, or Direct to
        contact the provider yourself.
      </p>

      <form className="mt-8 flex flex-col gap-3 sm:flex-row" action="/services" method="get">
        <input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Search services"
          className="flex-1 border border-ink-900/15 bg-white/70 px-3 py-2.5 text-sm outline-none ring-brass-400 focus:ring-2"
        />
        <input
          name="city"
          defaultValue={params.city ?? ""}
          placeholder="City"
          className="w-full border border-ink-900/15 bg-white/70 px-3 py-2.5 text-sm outline-none ring-brass-400 focus:ring-2 sm:w-40"
        />
        <button
          type="submit"
          className="rounded-md bg-ink-900 px-4 py-2.5 text-sm font-semibold text-mist-50 hover:bg-ink-800"
        >
          Search
        </button>
      </form>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/services"
          className={`px-3 py-1.5 text-sm ${
            !params.category ? "bg-ink-900 text-mist-50" : "bg-white/60 text-ink-800 hover:bg-white"
          }`}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/services?category=${cat.slug}`}
            className={`px-3 py-1.5 text-sm ${
              params.category === cat.slug
                ? "bg-ink-900 text-mist-50"
                : "bg-white/60 text-ink-800 hover:bg-white"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {services.map((service) => (
          <Link
            key={service.id}
            href={`/services/${service.id}`}
            className="border border-ink-900/10 bg-white/65 p-5 transition hover:border-ink-900/30 hover:bg-white"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600">
                  {service.category.name}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-ink-950">{service.title}</h2>
                <p className="mt-2 text-sm text-ink-700/80">{service.description}</p>
                <p className="mt-3 text-sm text-ink-700">
                  {service.provider.user.name} · {service.provider.city} · ★{" "}
                  {service.provider.ratingAvg.toFixed(1)}
                </p>
              </div>
              <p className="shrink-0 font-display text-2xl text-ink-900">
                {priceLabel(service.priceCents, service.priceUnit)}
              </p>
            </div>
          </Link>
        ))}
        {services.length === 0 && (
          <p className="text-ink-700">No services match that filter yet.</p>
        )}
      </div>
    </div>
  );
}
