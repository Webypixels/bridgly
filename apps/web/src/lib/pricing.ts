import {
  bridgeFeeCents,
  bridgeTotalCents,
  formatMoney,
  priceLabel,
} from "@webypixels/shared";

export { bridgeFeeCents, bridgeTotalCents, priceLabel };

export function formatPrice(cents: number) {
  return formatMoney(cents);
}

/** Service override, else platform default from admin settings. */
export function resolveBridgeFeePercent(
  serviceFeePercent: number | null | undefined,
  platformDefault: number
): number {
  return serviceFeePercent ?? platformDefault;
}

export function bridgePriceForService(
  priceCents: number,
  serviceFeePercent: number | null | undefined,
  platformDefault: number
) {
  const feePercent = resolveBridgeFeePercent(serviceFeePercent, platformDefault);
  return {
    feePercent,
    totalCents: bridgeTotalCents(priceCents, feePercent),
  };
}
