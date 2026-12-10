import { NextRequest, NextResponse } from "next/server";
import { getSession } from "../session";
import { getUserProfile, updateUserProfile } from "@/lib/portal/store";
import { z } from "zod";
import { rateLimitResponse } from "@/lib/security/rate-limit";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  company: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(32).optional(),
  type: z.enum(["individual", "company"]).optional(),
  address: z.object({
    street: z.string().trim().min(3).max(120),
    street2: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2).max(80),
    province: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(5).max(16),
    country: z.string().trim().max(80).optional(),
  }).optional(),
});

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const profile = await getUserProfile(session.user.email as string);
  return NextResponse.json({ ...profile, email: session.user.email });
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const limited = await rateLimitResponse({
    action: "client-settings-update",
    identifier: session.user.email,
    windowSeconds: 60 * 60,
    max: 20,
    requestHeaders: request.headers,
  });
  if (limited) return limited;

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile fields" }, { status: 400 });
  }

  await updateUserProfile(session.user.email as string, parsed.data);
  const profile = await getUserProfile(session.user.email as string);
  return NextResponse.json(profile);
}
