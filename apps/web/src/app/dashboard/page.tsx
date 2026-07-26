import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/pricing";
import { BookingActions } from "@/components/BookingActions";

export default async function CustomerDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");
  if (session.role === "ADMIN") redirect("/admin");
  if (session.role === "PROVIDER") redirect("/provider");

  const bookings = await prisma.booking.findMany({
    where: { customerId: session.id },
    include: {
      service: { include: { category: true } },
      provider: { include: { user: { select: { name: true, phone: true, email: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-ink-950">My jobs</h1>
          <p className="mt-2 text-ink-700/85">Track Bridge bookings and Direct contacts.</p>
        </div>
        <Link
          href="/services"
          className="rounded-md bg-ink-900 px-4 py-2.5 text-sm font-semibold text-mist-50 hover:bg-ink-800"
        >
          Book another service
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {bookings.map((booking) => {
          const showContact =
            booking.path === "DIRECT" ||
            ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(booking.status);

          return (
            <article key={booking.id} className="border border-ink-900/10 bg-white/70 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600">
                    {booking.path} · {booking.status}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-ink-950">{booking.service.title}</h2>
                  <p className="mt-1 text-sm text-ink-700">
                    {booking.service.category.name} · {booking.address}, {booking.city}
                  </p>
                  {booking.provider && (
                    <p className="mt-2 text-sm text-ink-700">
                      Provider: {booking.provider.user.name}
                      {showContact && booking.provider.user.phone
                        ? ` · ${booking.provider.user.phone}`
                        : ""}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl text-ink-900">
                    {formatPrice(booking.totalCents)}
                  </p>
                  {booking.path === "BRIDGE" && booking.feeCents > 0 && (
                    <p className="text-xs text-ink-600">includes {formatPrice(booking.feeCents)} fee</p>
                  )}
                </div>
              </div>
              {booking.notes && (
                <p className="mt-3 text-sm text-ink-700/80">Notes: {booking.notes}</p>
              )}
              {booking.path === "DIRECT" && (
                <p className="mt-3 text-xs text-clay-600">
                  Direct path — Bridgely is not liable for damage, quality, or payment disputes.
                </p>
              )}
              <BookingActions
                bookingId={booking.id}
                path={booking.path}
                status={booking.status}
                role="CUSTOMER"
              />
            </article>
          );
        })}
        {bookings.length === 0 && (
          <p className="text-ink-700">
            No jobs yet.{" "}
            <Link href="/services" className="font-semibold underline">
              Browse services
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
