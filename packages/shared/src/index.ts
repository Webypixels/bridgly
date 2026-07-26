export type UserRole = "CUSTOMER" | "PROVIDER" | "ADMIN";

export type BookingPath = "BRIDGE" | "DIRECT";

export type BookingStatus =
  | "PENDING"
  | "ASSIGNED"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED";

export type PriceUnit = "FIXED" | "HOURLY" | "VISIT";

export const SERVICE_CATEGORIES = [
  { slug: "plumbing", name: "Plumbing", icon: "wrench" },
  { slug: "electrical", name: "Electrical", icon: "bolt" },
  { slug: "cleaning", name: "Cleaning", icon: "sparkles" },
  { slug: "hvac", name: "HVAC", icon: "thermometer" },
  { slug: "handyman", name: "Handyman", icon: "hammer" },
  { slug: "painting", name: "Painting", icon: "paint" },
  { slug: "pest-control", name: "Pest Control", icon: "bug" },
  { slug: "moving", name: "Moving Help", icon: "truck" },
] as const;

export type CategorySlug = (typeof SERVICE_CATEGORIES)[number]["slug"];

export const BRIDGE_FEE_PERCENT = 12;

export const LIABILITY_COPY = {
  bridge: {
    title: "Bridge-protected booking",
    summary:
      "You book and pay through Bridgely. We assign a vetted provider, track the job, and stand behind Bridge jobs within our guarantee window.",
    covered: [
      "Provider assignment and job tracking",
      "On-platform payment record",
      "Dispute window after completion",
      "Reassignment support if a provider no-shows",
    ],
    notCovered: [
      "Pre-existing damage unrelated to the job",
      "Customer-caused damage",
      "Work outside the agreed scope",
    ],
  },
  direct: {
    title: "Direct contact",
    summary:
      "You contact the provider yourself and arrange payment outside Bridgely. We act only as a directory bridge and are not responsible for quality, damage, delays, or disputes.",
    covered: ["Provider profile and listed estimate", "Contact details access"],
    notCovered: [
      "Job quality or workmanship",
      "Property damage or loss",
      "Payment disputes",
      "No-shows or scheduling issues",
    ],
  },
} as const;

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function bridgeFeeCents(subtotalCents: number): number {
  return Math.round((subtotalCents * BRIDGE_FEE_PERCENT) / 100);
}

export function bridgeTotalCents(subtotalCents: number): number {
  return subtotalCents + bridgeFeeCents(subtotalCents);
}
