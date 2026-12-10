import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "../session";
import { isAdminSession } from "@/lib/auth/server-session";
import { createInvoice, getAllInvoices, updateInvoiceStatus } from "@/lib/management/store";
import { rateLimitResponse } from "@/lib/security/rate-limit";

const invoiceInput = z.object({
  service: z.string().trim().min(2).max(160),
  amount: z.number().finite().min(0).max(1_000_000),
  date: z.string().trim().min(4).max(40),
  status: z.enum(["paid", "pending"]).default("pending"),
  url: z.string().url().max(1000).optional(),
  stripeInvoiceId: z.string().trim().max(120).optional(),
  quoteId: z.string().trim().max(80).optional(),
  id: z.string().trim().max(80).optional(),
});

const mutationSchema = z.object({
  action: z.literal("create").optional(),
  clientEmail: z.string().trim().email().max(254).optional(),
  invoice: invoiceInput.optional(),
  id: z.string().trim().min(1).max(80).optional(),
  status: z.enum(["paid", "pending"]).optional(),
});

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const data = await getAllInvoices();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limited = await rateLimitResponse({
    action: "management-invoice-mutation",
    identifier: session.user.email,
    windowSeconds: 60 * 60,
    max: 120,
    requestHeaders: request.headers,
  });
  if (limited) return limited;

  try {
    const parsed = mutationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid invoice mutation" }, { status: 400 });
    }
    const body = parsed.data;
    if (body.action === "create") {
      if (!body.clientEmail || !body.invoice) {
        return NextResponse.json({ error: "Client email and invoice are required" }, { status: 400 });
      }
      await createInvoice(body.clientEmail.toLowerCase(), body.invoice);
      return NextResponse.json({ ok: true });
    }
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "Invoice id and status are required" }, { status: 400 });
    }
    await updateInvoiceStatus(body.id, body.status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Management invoice mutation failed:", err);
    return NextResponse.json({ error: "Invoice update failed" }, { status: 500 });
  }
}
