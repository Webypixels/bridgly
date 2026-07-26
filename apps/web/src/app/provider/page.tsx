import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, priceLabel } from "@/lib/pricing";
import { BookingActions } from "@/components/BookingActions";

export default async function ProviderDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/provider");
  if (session.role !== "PROVIDER") redirect("/dashboard");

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

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-3xl">Provider profile missing</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl text-ink-950">Provider desk</h1>
      <p className="mt-2 text-ink-700/85">
        {profile.city} · ★ {profile.ratingAvg.toFixed(1)} · Bridge jobs only are managed here.
      </p>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-ink-950">Your services</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {profile.services.map((service) => (
            <div key={service.id} className="border border-ink-900/10 bg-white/65 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-ink-600">
                {service.category.name}
              </p>
              <p className="mt-1 font-semibold text-ink-950">{service.title}</p>
              <p className="mt-2 text-sm text-ink-700">
                {priceLabel(service.priceCents, service.priceUnit)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-ink-950">Bridge assignments</h2>
        <div className="mt-4 space-y-4">
          {profile.bookings.map((booking) => (
            <article key={booking.id} className="border border-ink-900/10 bg-white/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600">
                {booking.status}
              </p>
              <h3 className="mt-1 text-xl font-semibold">{booking.service.title}</h3>
              <p className="mt-1 text-sm text-ink-700">
                {booking.customer.name} · {booking.address}, {booking.city}
              </p>
              <p className="mt-2 text-sm">Payout basis: {formatPrice(booking.subtotalCents)}</p>
              <BookingActions
                bookingId={booking.id}
                path="BRIDGE"
                status={booking.status}
                role="PROVIDER"
              />
            </article>
          ))}
          {profile.bookings.length === 0 && (
            <p className="text-ink-700">No Bridge jobs assigned yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
