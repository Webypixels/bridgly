import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensurePlatformSettings, getPlatformSettings } from "@/lib/platform";

export async function GET() {
  const settings = await getPlatformSettings();
  return NextResponse.json({ settings });
}

const patchSchema = z.object({
  bridgeFeePercent: z.number().int().min(0).max(50).optional(),
  heroEyebrow: z.string().min(2).max(120).optional(),
  heroTitle: z.string().min(2).max(200).optional(),
  heroSubtitle: z.string().min(2).max(500).optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "ADMIN") return forbidden();

  try {
    const body = patchSchema.parse(await req.json());
    await ensurePlatformSettings();
    const settings = await prisma.platformSettings.update({
      where: { id: "default" },
      data: body,
    });
    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
