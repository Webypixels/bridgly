import { calculateBridgePricing } from "@webypixels/shared";
import { prisma } from "@/lib/prisma";

export type PlatformSettingsData = {
  id: string;
  bridgeFeePercent: number;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
};

const DEFAULTS: Omit<PlatformSettingsData, "id"> = {
  bridgeFeePercent: 12,
  heroEyebrow: "Swat Valley · Local services",
  heroTitle: "Book trusted pros in Swat",
  heroSubtitle:
    "See services and prices in PKR across Swat, then choose Bridge protection or contact the provider directly.",
};

async function readSettingsRaw(): Promise<PlatformSettingsData | null> {
  try {
    const rows = await prisma.$queryRaw<
      Array<{
        id: string;
        bridgeFeePercent: number;
        heroEyebrow: string;
        heroTitle: string;
        heroSubtitle: string;
      }>
    >`SELECT id, bridgeFeePercent, heroEyebrow, heroTitle, heroSubtitle FROM PlatformSettings WHERE id = 'default' LIMIT 1`;
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPlatformSettings(): Promise<PlatformSettingsData> {
  if ("platformSettings" in prisma && prisma.platformSettings) {
    const row = await prisma.platformSettings.findUnique({ where: { id: "default" } });
    if (row) return row;
  } else {
    const row = await readSettingsRaw();
    if (row) return row;
  }

  return { id: "default", ...DEFAULTS };
}

export async function ensurePlatformSettings() {
  if ("platformSettings" in prisma && prisma.platformSettings) {
    return prisma.platformSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...DEFAULTS },
      update: {},
    });
  }

  const existing = await readSettingsRaw();
  if (existing) return existing;

  await prisma.$executeRaw`
    INSERT INTO PlatformSettings (id, bridgeFeePercent, heroEyebrow, heroTitle, heroSubtitle, updatedAt)
    VALUES ('default', ${DEFAULTS.bridgeFeePercent}, ${DEFAULTS.heroEyebrow}, ${DEFAULTS.heroTitle}, ${DEFAULTS.heroSubtitle}, CURRENT_TIMESTAMP)
  `;

  return getPlatformSettings();
}

export function pricingForBridge(subtotalCents: number, feePercent: number) {
  return calculateBridgePricing(subtotalCents, feePercent);
}

export { calculateBridgePricing };
