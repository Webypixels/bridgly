import { bridgeFeeCents, bridgeTotalCents } from "@bridgely/shared";

export { bridgeFeeCents, bridgeTotalCents };

export function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function priceLabel(cents: number, unit: "FIXED" | "HOURLY" | "VISIT") {
  const base = formatPrice(cents);
  if (unit === "HOURLY") return `${base}/hr`;
  if (unit === "VISIT") return `from ${base}`;
  return base;
}
