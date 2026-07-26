import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { DEFAULT_CITY } from "@webypixels/shared";

const prisma = new PrismaClient();

async function main() {
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();
  await prisma.platformSettings.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.user.deleteMany();

  await prisma.platformSettings.create({
    data: {
      id: "default",
      bridgeFeePercent: 12,
      heroEyebrow: "Swat Valley · Local services",
      heroTitle: "Book trusted pros in Swat",
      heroSubtitle:
        "See services and prices in PKR across Swat, then choose Bridge protection or contact the provider directly.",
    },
  });

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@webypixels.app",
      name: "Usman Admin",
      phone: "+92 346 1234567",
      role: "ADMIN",
      passwordHash,
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "customer@webypixels.app",
      name: "Ahmed Khan",
      phone: "+92 300 1234567",
      role: "CUSTOMER",
      passwordHash,
    },
  });

  const providerUser = await prisma.user.create({
    data: {
      email: "provider@webypixels.app",
      name: "Hassan Plumber",
      phone: "+92 345 1234567",
      role: "PROVIDER",
      passwordHash,
    },
  });

  const provider2User = await prisma.user.create({
    data: {
      email: "jordan@webypixels.app",
      name: "Bilal Electrician",
      phone: "+92 333 1234567",
      role: "PROVIDER",
      passwordHash,
    },
  });

  const provider3User = await prisma.user.create({
    data: {
      email: "sam@webypixels.app",
      name: "Fatima Cleaner",
      phone: "+92 347 1234567",
      role: "PROVIDER",
      passwordHash,
    },
  });

  const categories = await Promise.all(
    [
      {
        slug: "plumbing",
        name: "Plumbing",
        description: "Leaks, drains, fixtures, and emergency repairs",
        icon: "wrench",
      },
      {
        slug: "electrical",
        name: "Electrical",
        description: "Outlets, lighting, wiring, and safe installs",
        icon: "bolt",
      },
      {
        slug: "cleaning",
        name: "Cleaning",
        description: "Home deep cleans and recurring upkeep",
        icon: "sparkles",
      },
      {
        slug: "hvac",
        name: "AC & Cooling",
        description: "AC servicing, gas refill, and cooling tune-ups for Swat summers",
        icon: "thermometer",
      },
      {
        slug: "handyman",
        name: "Handyman",
        description: "Mounting, fixes, and small home projects",
        icon: "hammer",
      },
      {
        slug: "painting",
        name: "Painting",
        description: "Interior refresh and touch-up work",
        icon: "paint",
      },
      {
        slug: "pest-control",
        name: "Pest Control",
        description: "Inspections and treatments for common pests",
        icon: "bug",
      },
      {
        slug: "moving",
        name: "Moving Help",
        description: "Local loading, unloading, and furniture moves in Swat",
        icon: "truck",
      },
    ].map((c) => prisma.category.create({ data: c }))
  );

  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const pat = await prisma.providerProfile.create({
    data: {
      userId: providerUser.id,
      bio: "Experienced plumber serving Mingora and Saidu Sharif. Fast diagnostics and reliable repairs.",
      city: DEFAULT_CITY,
      areas: "Mingora, Saidu Sharif, Green Square",
      verified: true,
    },
  });

  const jordan = await prisma.providerProfile.create({
    data: {
      userId: provider2User.id,
      bio: "Electrician focused on safe residential wiring, lighting, and AC electrical work.",
      city: DEFAULT_CITY,
      areas: "Mingora, Bahrain, Barikot",
      verified: true,
    },
  });

  const sam = await prisma.providerProfile.create({
    data: {
      userId: provider3User.id,
      bio: "Detail-oriented cleaner for move-ins, deep cleans, and weekly routines across Swat.",
      city: DEFAULT_CITY,
      areas: "Mingora, Matta, Kanju",
      verified: true,
    },
  });

  const services = await Promise.all([
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.plumbing.id,
        title: "Leak diagnosis & repair",
        description: "Find the source, stop the leak, and quote any parts before work continues.",
        priceCents: 800000,
        priceUnit: "VISIT",
      },
    }),
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.plumbing.id,
        title: "Drain clearing",
        description: "Kitchen, bath, and laundry drain clearing with inspection when needed.",
        priceCents: 1200000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.handyman.id,
        title: "Fixture install",
        description: "Faucet, geyser, or toilet install with haul-away of the old unit.",
        priceCents: 1500000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug.electrical.id,
        title: "Outlet & switch repair",
        description: "Troubleshoot dead outlets, replace worn switches, and test circuit safety.",
        priceCents: 600000,
        priceUnit: "VISIT",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug.electrical.id,
        title: "Ceiling fan / light install",
        description: "Mount and wire a new fixture. Includes basic patching of the canopy area.",
        priceCents: 800000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug.hvac.id,
        title: "AC tune-up visit",
        description: "Filter check, gas level, coil inspection, and performance report for summer.",
        priceCents: 750000,
        priceUnit: "VISIT",
      },
    }),
    prisma.service.create({
      data: {
        providerId: sam.id,
        categoryId: bySlug.cleaning.id,
        title: "2-bedroom deep clean",
        description: "Kitchen, baths, floors, and high-touch surfaces. Supplies included.",
        priceCents: 1800000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: sam.id,
        categoryId: bySlug.cleaning.id,
        title: "Recurring weekly clean",
        description: "Standard weekly reset for apartments and small homes.",
        priceCents: 200000,
        priceUnit: "HOURLY",
      },
    }),
    prisma.service.create({
      data: {
        providerId: sam.id,
        categoryId: bySlug.moving.id,
        title: "Local loading help (2 hrs)",
        description: "Two helpers for loading or unloading. Truck not included.",
        priceCents: 1000000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.painting.id,
        title: "Single room refresh",
        description: "Prep, cut-in, and two coats for one average bedroom.",
        priceCents: 3500000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug["pest-control"].id,
        title: "Home pest inspection",
        description: "Walkthrough, treatment plan, and same-day basic treatment when suitable.",
        priceCents: 800000,
        priceUnit: "VISIT",
      },
    }),
  ]);

  await prisma.service.update({ where: { id: services[0].id }, data: { featured: true, featuredOrder: 1 } });
  await prisma.service.update({ where: { id: services[5].id }, data: { featured: true, featuredOrder: 2 } });
  await prisma.service.update({ where: { id: services[6].id }, data: { featured: true, featuredOrder: 3 } });

  await prisma.booking.create({
    data: {
      customerId: customer.id,
      providerId: pat.id,
      serviceId: services[0].id,
      path: "BRIDGE",
      status: "ASSIGNED",
      address: "House 12, Green Square, Mingora",
      city: DEFAULT_CITY,
      notes: "Kitchen sink drip under cabinet",
      subtotalCents: 800000,
      feePercent: 12,
      feeCents: 96000,
      totalCents: 896000,
      liabilityAccepted: true,
      scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  await prisma.booking.create({
    data: {
      customerId: customer.id,
      providerId: sam.id,
      serviceId: services[6].id,
      path: "DIRECT",
      status: "COMPLETED",
      address: "House 12, Green Square, Mingora",
      city: DEFAULT_CITY,
      notes: "Contacted directly for move-out clean",
      subtotalCents: 1800000,
      feeCents: 0,
      totalCents: 1800000,
      liabilityAccepted: true,
      contactRevealed: true,
    },
  });

  const completedPlumbing = await prisma.booking.create({
    data: {
      customerId: customer.id,
      providerId: pat.id,
      serviceId: services[0].id,
      path: "BRIDGE",
      status: "COMPLETED",
      address: "House 8, Saidu Sharif Road",
      city: DEFAULT_CITY,
      notes: "Fixed bathroom leak quickly",
      subtotalCents: 800000,
      feePercent: 12,
      feeCents: 96000,
      totalCents: 896000,
      liabilityAccepted: true,
    },
  });

  const completedElectrical = await prisma.booking.create({
    data: {
      customerId: customer.id,
      providerId: jordan.id,
      serviceId: services[5].id,
      path: "BRIDGE",
      status: "COMPLETED",
      address: "Shop 3, Green Square",
      city: DEFAULT_CITY,
      notes: "AC wiring check",
      subtotalCents: 1200000,
      feePercent: 12,
      feeCents: 144000,
      totalCents: 1344000,
      liabilityAccepted: true,
    },
  });

  await prisma.review.createMany({
    data: [
      {
        bookingId: completedPlumbing.id,
        authorId: customer.id,
        rating: 5,
        comment: "Hassan found the leak fast and explained everything clearly. Would book again.",
      },
      {
        bookingId: completedElectrical.id,
        authorId: customer.id,
        rating: 4,
        comment: "Good work on the wiring. Arrived on time and left the place tidy.",
      },
    ],
  });

  async function syncProviderRating(providerId: string) {
    const reviews = await prisma.review.findMany({
      where: { booking: { providerId, path: "BRIDGE", status: "COMPLETED" } },
      select: { rating: true },
    });
    const ratingCount = reviews.length;
    const ratingAvg =
      ratingCount === 0
        ? 0
        : Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount) * 10) / 10;
    await prisma.providerProfile.update({
      where: { id: providerId },
      data: { ratingAvg, ratingCount },
    });
  }

  await Promise.all([pat.id, jordan.id, sam.id].map(syncProviderRating));

  console.log("Seeded Webypixels demo data for Swat");
  console.log({ admin: admin.email, customer: customer.email, provider: providerUser.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
