import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CustomerDashboard } from "@/components/dashboard/CustomerDashboard";

const ACTIVE = ["PENDING", "ASSIGNED", "ACCEPTED", "IN_PROGRESS", "DISPUTED"];

export default async function CustomerDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");
  if (session.role === "ADMIN") redirect("/admin");
  if (session.role === "PROVIDER") redirect("/provider");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { name: true, email: true, phone: true, role: true },
  });
  if (!user) redirect("/login?next=/dashboard");

  const bookings = await prisma.booking.findMany({
    where: { customerId: session.id },
    include: {
      service: { include: { category: true } },
      provider: { include: { user: { select: { name: true, phone: true, email: true } } } },
      reviews: { include: { author: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  const [activeCount, completedCount, totalCount, bridgeCount, directCount, pendingCount] =
    await Promise.all([
      prisma.booking.count({
        where: { customerId: session.id, status: { in: ACTIVE } },
      }),
      prisma.booking.count({
        where: { customerId: session.id, status: "COMPLETED" },
      }),
      prisma.booking.count({ where: { customerId: session.id } }),
      prisma.booking.count({ where: { customerId: session.id, path: "BRIDGE" } }),
      prisma.booking.count({ where: { customerId: session.id, path: "DIRECT" } }),
      prisma.booking.count({
        where: { customerId: session.id, path: "BRIDGE", status: "PENDING", providerId: null },
      }),
    ]);

  return (
    <CustomerDashboard
      userName={session.name}
      account={{
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      }}
      stats={{
        activeCount,
        completedCount,
        totalCount,
        bridgeCount,
        directCount,
        pendingCount,
      }}
      bookings={bookings.map((booking) => {
        const showContact =
          booking.path === "DIRECT" ||
          ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(booking.status);

        return {
          id: booking.id,
          path: booking.path,
          status: booking.status,
          serviceTitle: booking.service.title,
          categoryName: booking.service.category.name,
          address: booking.address,
          city: booking.city,
          notes: booking.notes,
          totalCents: booking.totalCents,
          createdAt: booking.createdAt.toISOString(),
          scheduledFor: booking.scheduledFor?.toISOString() ?? null,
          providerName: booking.provider?.user.name ?? null,
          providerPhone: booking.provider?.user.phone ?? null,
          providerEmail: booking.provider?.user.email ?? null,
          showContact,
          canReview:
            booking.path === "BRIDGE" &&
            booking.status === "COMPLETED" &&
            Boolean(booking.providerId) &&
            booking.reviews.length === 0,
          review: booking.reviews[0]
            ? {
                rating: booking.reviews[0].rating,
                comment: booking.reviews[0].comment,
                authorName: booking.reviews[0].author.name,
                createdAt: booking.reviews[0].createdAt.toISOString(),
              }
            : null,
        };
      })}
    />
  );
}
