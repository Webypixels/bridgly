import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/pricing";
import { BookingActions } from "@/components/BookingActions";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "ADMIN") redirect("/dashboard");

  const [users, providers, services, bridgePending, allBookings, providerList] = await Promise.all([
    prisma.user.count(),
    prisma.providerProfile.count(),
    prisma.service.count({ where: { active: true } }),
    prisma.booking.findMany({
      where: { path: "BRIDGE", status: { in: ["PENDING", "ASSIGNED", "DISPUTED"] } },
      include: {
        service: true,
        customer: { select: { name: true, email: true, phone: true } },
        provider: { include: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.booking.findMany({
      include: {
        service: true,
        customer: { select: { name: true } },
        provider: { include: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.providerProfile.findMany({
      include: { user: { select: { name: true } } },
      orderBy: { ratingAvg: "desc" },
    }),
  ]);

  const providerOptions = providerList.map((p) => ({ id: p.id, name: p.user.name }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl text-ink-950">Admin bridge</h1>
      <p className="mt-2 text-ink-700/85">
        Assign providers to Bridge requests and resolve protected-job disputes.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Users", value: users },
          { label: "Providers", value: providers },
          { label: "Active services", value: services },
        ].map((stat) => (
          <div key={stat.label} className="border border-ink-900/10 bg-white/65 p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-ink-600">{stat.label}</p>
            <p className="mt-2 font-display text-3xl text-ink-950">{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Needs attention</h2>
        <div className="mt-4 space-y-4">
          {bridgePending.map((booking) => (
            <article key={booking.id} className="border border-ink-900/10 bg-white/75 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600">
                {booking.status} · Bridge
              </p>
              <h3 className="mt-1 text-xl font-semibold">{booking.service.title}</h3>
              <p className="mt-1 text-sm text-ink-700">
                {booking.customer.name} · {booking.address}, {booking.city}
              </p>
              <p className="mt-1 text-sm text-ink-700">
                Current provider: {booking.provider?.user.name ?? "Unassigned"} ·{" "}
                {formatPrice(booking.totalCents)}
              </p>
              <BookingActions
                bookingId={booking.id}
                path="BRIDGE"
                status={booking.status}
                role="ADMIN"
                providers={providerOptions}
              />
            </article>
          ))}
          {bridgePending.length === 0 && (
            <p className="text-ink-700">No pending Bridge jobs right now.</p>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Recent activity</h2>
        <div className="mt-4 overflow-x-auto border border-ink-900/10 bg-white/65">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-ink-900/10 bg-mist-100/80 text-xs uppercase tracking-[0.12em] text-ink-600">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Path</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {allBookings.map((b) => (
                <tr key={b.id} className="border-b border-ink-900/5">
                  <td className="px-4 py-3">{b.service.title}</td>
                  <td className="px-4 py-3">{b.path}</td>
                  <td className="px-4 py-3">{b.status}</td>
                  <td className="px-4 py-3">{b.customer.name}</td>
                  <td className="px-4 py-3">{formatPrice(b.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
