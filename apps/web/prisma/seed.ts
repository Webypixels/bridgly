import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@bridgely.app",
      name: "Alex Admin",
      phone: "+1 555 0100",
      role: "ADMIN",
      passwordHash,
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "customer@bridgely.app",
      name: "Casey Customer",
      phone: "+1 555 0101",
      role: "CUSTOMER",
      passwordHash,
    },
  });

  const providerUser = await prisma.user.create({
    data: {
      email: "provider@bridgely.app",
      name: "Pat Provider",
      phone: "+1 555 0200",
      role: "PROVIDER",
      passwordHash,
    },
  });

  const provider2User = await prisma.user.create({
    data: {
      email: "jordan@bridgely.app",
      name: "Jordan Lee",
      phone: "+1 555 0201",
      role: "PROVIDER",
      passwordHash,
    },
  });

  const provider3User = await prisma.user.create({
    data: {
      email: "sam@bridgely.app",
      name: "Sam Rivera",
      phone: "+1 555 0202",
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
        description: "Outlets, lighting, panels, and safe installs",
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
        name: "HVAC",
        description: "Heating, cooling, and seasonal tune-ups",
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
        description: "Local loading, unloading, and furniture moves",
        icon: "truck",
      },
    ].map((c) => prisma.category.create({ data: c }))
  );

  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const pat = await prisma.providerProfile.create({
    data: {
      userId: providerUser.id,
      bio: "Licensed plumber with 12 years across the metro. Fast diagnostics and clean finishes.",
      city: "Austin",
      areas: "Downtown, East Austin, South Lamar",
      verified: true,
      ratingAvg: 4.9,
      ratingCount: 48,
    },
  });

  const jordan = await prisma.providerProfile.create({
    data: {
      userId: provider2User.id,
      bio: "Electrician focused on safe residential upgrades and lighting installs.",
      city: "Austin",
      areas: "North Austin, Round Rock, Domain",
      verified: true,
      ratingAvg: 4.8,
      ratingCount: 36,
    },
  });

  const sam = await prisma.providerProfile.create({
    data: {
      userId: provider3User.id,
      bio: "Detail-oriented cleaner for move-ins, deep cleans, and weekly routines.",
      city: "Austin",
      areas: "Central, Hyde Park, Mueller",
      verified: true,
      ratingAvg: 4.7,
      ratingCount: 61,
    },
  });

  const services = await Promise.all([
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.plumbing.id,
        title: "Leak diagnosis & repair",
        description: "Find the source, stop the leak, and quote any parts before work continues.",
        priceCents: 8900,
        priceUnit: "VISIT",
      },
    }),
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.plumbing.id,
        title: "Drain clearing",
        description: "Kitchen, bath, and laundry drain clearing with camera check when needed.",
        priceCents: 12900,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.handyman.id,
        title: "Fixture install",
        description: "Faucet, disposal, or toilet install with haul-away of the old unit.",
        priceCents: 14900,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug.electrical.id,
        title: "Outlet & switch repair",
        description: "Troubleshoot dead outlets, replace worn switches, and test circuit safety.",
        priceCents: 9900,
        priceUnit: "VISIT",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug.electrical.id,
        title: "Ceiling fan / light install",
        description: "Mount and wire a new fixture. Includes basic patching of the canopy area.",
        priceCents: 17500,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug.hvac.id,
        title: "AC tune-up visit",
        description: "Filter check, coil inspection, and performance report for cooling season.",
        priceCents: 11900,
        priceUnit: "VISIT",
      },
    }),
    prisma.service.create({
      data: {
        providerId: sam.id,
        categoryId: bySlug.cleaning.id,
        title: "2-bedroom deep clean",
        description: "Kitchen, baths, floors, and high-touch surfaces. Supplies included.",
        priceCents: 18900,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: sam.id,
        categoryId: bySlug.cleaning.id,
        title: "Recurring weekly clean",
        description: "Standard weekly reset for apartments and small homes.",
        priceCents: 4500,
        priceUnit: "HOURLY",
      },
    }),
    prisma.service.create({
      data: {
        providerId: sam.id,
        categoryId: bySlug.moving.id,
        title: "Local loading help (2 hrs)",
        description: "Two movers for loading or unloading. Truck not included.",
        priceCents: 16000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: pat.id,
        categoryId: bySlug.painting.id,
        title: "Single room refresh",
        description: "Prep, cut-in, and two coats for one average bedroom.",
        priceCents: 28000,
        priceUnit: "FIXED",
      },
    }),
    prisma.service.create({
      data: {
        providerId: jordan.id,
        categoryId: bySlug["pest-control"].id,
        title: "Home pest inspection",
        description: "Walkthrough, treatment plan, and same-day basic treatment when suitable.",
        priceCents: 9900,
        priceUnit: "VISIT",
      },
    }),
  ]);

  await prisma.booking.create({
    data: {
      customerId: customer.id,
      providerId: pat.id,
      serviceId: services[0].id,
      path: "BRIDGE",
      status: "ASSIGNED",
      address: "1204 Willow St",
      city: "Austin",
      notes: "Kitchen sink drip under cabinet",
      subtotalCents: 8900,
      feeCents: 1068,
      totalCents: 9968,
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
      address: "1204 Willow St",
      city: "Austin",
      notes: "Contacted directly for move-out clean",
      subtotalCents: 18900,
      feeCents: 0,
      totalCents: 18900,
      liabilityAccepted: true,
      contactRevealed: true,
    },
  });

  console.log("Seeded Bridgely demo data");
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
