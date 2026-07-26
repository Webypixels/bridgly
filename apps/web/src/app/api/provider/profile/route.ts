import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { DEFAULT_AREAS, DEFAULT_CITY } from "@webypixels/shared";
import { getSession, unauthorized, forbidden } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  bio: z.string().min(10).max(500).optional(),
  city: z.string().min(2).max(80).optional(),
  areas: z.string().min(2).max(200).optional(),
  phone: z.string().min(6).max(30).optional(),
});

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "PROVIDER") return forbidden();

  const profile = await prisma.providerProfile.findUnique({
    where: { userId: session.id },
    include: { user: { select: { name: true, email: true, phone: true } } },
  });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return unauthorized();
  if (session.role !== "PROVIDER") return forbidden();

  try {
    const body = patchSchema.parse(await req.json());
    let profile = await prisma.providerProfile.findUnique({ where: { userId: session.id } });

    if (!profile) {
      profile = await prisma.providerProfile.create({
        data: {
          userId: session.id,
          bio: body.bio ?? "New Webypixels provider in Swat.",
          city: body.city ?? DEFAULT_CITY,
          areas: body.areas ?? DEFAULT_AREAS,
        },
      });
    } else {
      profile = await prisma.providerProfile.update({
        where: { id: profile.id },
        data: {
          ...(body.bio !== undefined ? { bio: body.bio } : {}),
          ...(body.city !== undefined ? { city: body.city } : {}),
          ...(body.areas !== undefined ? { areas: body.areas } : {}),
        },
      });
    }

    if (body.phone !== undefined) {
      await prisma.user.update({
        where: { id: session.id },
        data: { phone: body.phone },
      });
    }

    const refreshed = await prisma.providerProfile.findUnique({
      where: { id: profile.id },
      include: { user: { select: { name: true, email: true, phone: true } } },
    });

    return NextResponse.json({ profile: refreshed });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
