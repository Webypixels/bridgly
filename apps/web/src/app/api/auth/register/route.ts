import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { DEFAULT_AREAS, DEFAULT_CITY } from "@webypixels/shared";
import {
  createSessionToken,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  role: z.enum(["CUSTOMER", "PROVIDER"]).default("CUSTOMER"),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = await hashPassword(body.password);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email,
        phone: body.phone,
        role: body.role,
        passwordHash,
        ...(body.role === "PROVIDER"
          ? {
              providerProfile: {
                create: {
                  bio: "New Webypixels provider in Swat — complete your profile after login.",
                  city: DEFAULT_CITY,
                  areas: DEFAULT_AREAS,
                  verified: false,
                },
              },
            }
          : {}),
      },
    });

    const session = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    const token = await createSessionToken(session);
    await setSessionCookie(token);
    return NextResponse.json({ user: session, token }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
