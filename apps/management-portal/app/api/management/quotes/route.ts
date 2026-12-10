import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "../session";
import { isAdminSession } from "@/lib/auth/server-session";
import { createQuote, getAllQuotes, updateQuoteStatus } from "@/lib/management/store";
import { rateLimitResponse } from "@/lib/security/rate-limit";

const quoteInput = z.object({
  service: z.string().trim().min(2).max(160),
  property: z.string().trim().min(1).max(160),
  amount: z.number().finite().min(0).max(1_000_000),
  status: z.enum(["pending", "approved", "declined"]).default("pending"),
  details: z.record(z.string(), z.unknown()).optional(),
  breakdown: z.object({
    base: z.number().finite().min(0).max(1_000_000),
    gst: z.number().finite().min(0).max(100_000),
    total: z.number().finite().min(0).max(1_100_000),
  }).optional(),
  id: z.string().trim().max(80).optional(),
});

const updateSchema = z.object({
  action: z.literal("create").optional(),
  clientEmail: z.string().trim().email().max(254).optional(),
  quote: quoteInput.optional(),
  id: z.string().trim().min(1).max(80).optional(),
  status: z.enum(["pending", "approved", "declined"]).optional(),
});

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const data = await getAllQuotes();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limited = await rateLimitResponse({
    action: "management-quote-mutation",
    identifier: session.user.email,
    windowSeconds: 60 * 60,
    max: 120,
    requestHeaders: request.headers,
  });
  if (limited) return limited;

  try {
    const parsed = updateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quote mutation" }, { status: 400 });
    }
    const body = parsed.data;
    if (body.action === "create") {
      if (!body.clientEmail || !body.quote) {
        return NextResponse.json({ error: "Client email and quote are required" }, { status: 400 });
      }
      await createQuote(body.clientEmail.toLowerCase(), body.quote);
      return NextResponse.json({ ok: true });
    }
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "Quote id and status are required" }, { status: 400 });
    }
    await updateQuoteStatus(body.id, body.status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Management quote mutation failed:", err);
    return NextResponse.json({ error: "Quote update failed" }, { status: 500 });
  }
}
