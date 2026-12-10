import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getSql } from "@/lib/db";
import { updateInvoiceStatusByStripeId } from "@/lib/management/store";

export const runtime = "nodejs";

function stripeClient() {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) throw new Error("STRIPE_SECRET_KEY is not configured");
  return new Stripe(secret);
}

async function stripeEventExists(event: Stripe.Event) {
  const sql = getSql();
  if (!sql) throw new Error("DATABASE_URL is not configured");
  const rows = await sql<{ id: string }[]>`
    select id from stripe_events where id = ${event.id} limit 1
  `;
  return rows.length > 0;
}

async function recordStripeEvent(event: Stripe.Event) {
  const sql = getSql();
  if (!sql) throw new Error("DATABASE_URL is not configured");
  await sql`
    insert into stripe_events (id, type)
    values (${event.id}, ${event.type})
    on conflict (id) do nothing
  `;
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");

  if (!webhookSecret || !signature) {
    return NextResponse.json({ error: "Stripe webhook is not configured" }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    const body = await request.text();
    event = stripeClient().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    if (await stripeEventExists(event)) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (event.type === "invoice.paid") {
      const invoice = event.data.object as Stripe.Invoice;
      await updateInvoiceStatusByStripeId(invoice.id, "paid");
    }

    await recordStripeEvent(event);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing failed:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
