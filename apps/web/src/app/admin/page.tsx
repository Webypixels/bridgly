import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlatformSettings } from "@/lib/platform";
import { AdminDashboardPanels } from "@/components/admin/AdminDashboardPanels";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "ADMIN") redirect("/dashboard");

  const settings = await getPlatformSettings();

  const adminUser = await prisma.user.findUnique({
    where: { id: session.id },
    select: { name: true, email: true, phone: true, role: true },
  });
  if (!adminUser) redirect("/login?next=/admin");

  const [users, providers, servicesCount, bridgePending, allBookings, providerList, allServices] =
    await Promise.all([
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
        where: { path: "BRIDGE" },
        include: {
          service: true,
          customer: { select: { name: true, email: true, phone: true } },
          provider: { include: { user: { select: { name: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.providerProfile.findMany({
        include: { user: { select: { name: true } } },
        orderBy: { ratingAvg: "desc" },
      }),
      prisma.service.findMany({
        include: {
          category: true,
          provider: { include: { user: { select: { name: true } } } },
        },
        orderBy: [{ featured: "desc" }, { featuredOrder: "asc" }, { title: "asc" }],
      }),
    ]);

  const providerOptions = providerList.map((p) => ({ id: p.id, name: p.user.name }));

  const mapBooking = (b: (typeof allBookings)[number]) => ({
    id: b.id,
    serviceTitle: b.service.title,
    customerName: b.customer.name,
    customerEmail: b.customer.email,
    address: b.address,
    city: b.city,
    status: b.status,
    providerName: b.provider?.user.name ?? null,
    subtotalCents: b.subtotalCents,
    feeCents: b.feeCents,
    totalCents: b.totalCents,
    feePercent: b.feePercent,
    createdAt: b.createdAt.toISOString(),
  });

  const platformRevenue = await prisma.booking.aggregate({
    where: { path: "BRIDGE", status: "COMPLETED" },
    _sum: { feeCents: true },
  });

  const stats = {
    users,
    providers,
    liveServices: servicesCount,
    featured: allServices.filter((s) => s.featured).length,
    pendingJobs: bridgePending.length,
    unassignedJobs: allBookings.filter((b) => !b.providerId && b.status === "PENDING").length,
    totalJobs: allBookings.length,
    completedJobs: allBookings.filter((b) => b.status === "COMPLETED").length,
    platformRevenueCents: platformRevenue._sum.feeCents ?? 0,
    customFeeServices: allServices.filter((s) => s.bridgeFeePercent != null).length,
  };

  return (
    <AdminDashboardPanels
      adminName={session.name}
      account={{
        name: adminUser.name,
        email: adminUser.email,
        phone: adminUser.phone,
        role: adminUser.role,
      }}
      stats={stats}
      defaultFeePercent={settings.bridgeFeePercent}
      providers={providerOptions}
      settings={{
        bridgeFeePercent: settings.bridgeFeePercent,
        heroEyebrow: settings.heroEyebrow,
        heroTitle: settings.heroTitle,
        heroSubtitle: settings.heroSubtitle,
      }}
      pendingBookings={bridgePending.map(mapBooking)}
      bridgeBookings={allBookings.map(mapBooking)}
      services={allServices.map((s) => ({
        id: s.id,
        title: s.title,
        providerId: s.providerId,
        providerName: s.provider.user.name,
        categoryName: s.category.name,
        priceCents: s.priceCents,
        bridgeFeePercent: s.bridgeFeePercent,
        featured: s.featured,
        featuredOrder: s.featuredOrder,
        active: s.active,
      }))}
    />
  );
}
