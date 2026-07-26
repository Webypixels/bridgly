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

export const APP_NAME = "Webypixels";
export const DEFAULT_CURRENCY = "PKR";
export const DEFAULT_LOCALE = "en-PK";
export const DEFAULT_CITY = "Swat";
export const DEFAULT_AREAS = "Mingora, Saidu Sharif, Bahrain, Matta, Barikot";
export const APP_REGION = "Swat Valley";

export const SERVICE_CATEGORIES = [
  { slug: "plumbing", name: "Plumbing", icon: "wrench" },
  { slug: "electrical", name: "Electrical", icon: "bolt" },
  { slug: "cleaning", name: "Cleaning", icon: "sparkles" },
  { slug: "hvac", name: "AC & Cooling", icon: "thermometer" },
  { slug: "handyman", name: "Handyman", icon: "hammer" },
  { slug: "painting", name: "Painting", icon: "paint" },
  { slug: "pest-control", name: "Pest Control", icon: "bug" },
  { slug: "moving", name: "Moving Help", icon: "truck" },
] as const;

export type CategorySlug = (typeof SERVICE_CATEGORIES)[number]["slug"];

export const BRIDGE_FEE_PERCENT = 12;

export const DIRECT_PRICE_LABEL = "Provider sets price";
export const DIRECT_PRICE_HINT =
  "The provider decides what to charge — agree the final amount directly with them.";
export const BRIDGE_PRICE_HINT = "All-inclusive Bridge price through Webypixels.";

export const LIABILITY_COPY = {
  bridge: {
    title: "Bridge-protected booking",
    summary:
      "You book and pay through Webypixels. We assign a vetted local provider in Swat, track the job, and stand behind Bridge jobs within our guarantee window.",
    covered: [
      "Provider assignment and job tracking",
      "On-platform payment record in PKR",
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
      "You contact the provider yourself and arrange payment outside Webypixels. We act only as a local directory for Swat and are not responsible for quality, damage, delays, or disputes.",
    covered: ["Provider profile and contact access"],
    notCovered: [
      "Job quality or workmanship",
      "Property damage or loss",
      "Payment disputes",
      "No-shows or scheduling issues",
    ],
  },
} as const;

export function formatMoney(
  cents: number,
  currency = DEFAULT_CURRENCY,
  locale = DEFAULT_LOCALE
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function priceLabel(cents: number, unit: PriceUnit | string) {
  const base = formatMoney(cents);
  if (unit === "HOURLY") return `${base}/hr`;
  if (unit === "VISIT") return `from ${base}`;
  return base;
}

export function bridgeFeeCents(subtotalCents: number, feePercent = BRIDGE_FEE_PERCENT): number {
  return Math.round((subtotalCents * feePercent) / 100);
}

export function bridgeTotalCents(subtotalCents: number, feePercent = BRIDGE_FEE_PERCENT): number {
  return subtotalCents + bridgeFeeCents(subtotalCents, feePercent);
}

export function calculateBridgePricing(subtotalCents: number, feePercent = BRIDGE_FEE_PERCENT) {
  const feeCents = bridgeFeeCents(subtotalCents, feePercent);
  return {
    subtotalCents,
    feePercent,
    feeCents,
    totalCents: subtotalCents + feeCents,
  };
}
