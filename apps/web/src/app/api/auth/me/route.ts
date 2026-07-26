import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ user: null });

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      providerProfile: {
        select: {
          id: true,
          bio: true,
          city: true,
          areas: true,
          verified: true,
          ratingAvg: true,
          ratingCount: true,
        },
      },
    },
  });

  return NextResponse.json({ user });
}
