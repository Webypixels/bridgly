import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProviderDashboard } from "@/components/dashboard/ProviderDashboard";

export default async function ProviderDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/provider");
  if (session.role !== "PROVIDER") redirect("/dashboard");

  const [profile, categories] = await Promise.all([
    prisma.providerProfile.findUnique({
      where: { userId: session.id },
      include: {
        user: { select: { phone: true } },
        services: { include: { category: true }, orderBy: { updatedAt: "desc" } },
        bookings: {
          where: { path: "BRIDGE" },
          include: {
            service: true,
            customer: { select: { name: true, phone: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-3xl">Provider profile missing</h1>
      </div>
    );
  }

  const activeJobs = profile.bookings.filter((b) =>
    ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "DISPUTED"].includes(b.status)
  ).length;

  const completedJobs = profile.bookings.filter((b) => b.status === "COMPLETED").length;

  const totalEarnings = profile.bookings
    .filter((b) => b.status === "COMPLETED")
    .reduce((sum, b) => sum + b.subtotalCents, 0);

  return (
    <ProviderDashboard
      userName={session.name}
      account={{
        name: session.name,
        email: session.email,
        phone: profile.user.phone ?? null,
        role: session.role,
      }}
      profile={{
        bio: profile.bio,
        city: profile.city,
        areas: profile.areas,
        phone: profile.user.phone ?? "",
        ratingAvg: profile.ratingAvg,
        ratingCount: profile.ratingCount,
        verified: profile.verified,
      }}
      stats={{
        liveServices: profile.services.filter((s) => s.active).length,
        activeJobs,
        completedJobs,
        reviews: profile.ratingCount,
        totalEarningsCents: totalEarnings,
      }}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      services={profile.services.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        priceCents: s.priceCents,
        priceUnit: s.priceUnit,
        active: s.active,
        category: { id: s.category.id, name: s.category.name },
      }))}
      bookings={profile.bookings.map((b) => ({
        id: b.id,
        status: b.status,
        serviceTitle: b.service.title,
        customerName: b.customer.name,
        customerPhone: b.customer.phone,
        customerEmail: b.customer.email,
        address: b.address,
        city: b.city,
        notes: b.notes,
        subtotalCents: b.subtotalCents,
        createdAt: b.createdAt.toISOString(),
      }))}
    />
  );
}
