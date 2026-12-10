import { NextRequest, NextResponse } from "next/server";
import { getSession } from "../../../session";
import { approveQuote, addInvoice, getUserProfile, revertQuoteApproval, updateUserProfile, type Invoice } from "@/lib/portal/store";
import Stripe from "stripe";
import { rateLimitResponse } from "@/lib/security/rate-limit";

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession(req);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = await rateLimitResponse({
    action: "client-quote-approval",
    identifier: session.user.email,
    windowSeconds: 60 * 60,
    max: 20,
    requestHeaders: req.headers,
  });
  if (limited) return limited;

  if (process.env.NODE_ENV === "production" && !stripe) {
    console.error("STRIPE_SECRET_KEY is not configured");
    return NextResponse.json({ error: "Online invoicing is temporarily unavailable" }, { status: 503 });
  }

  const { id } = await params;
  const quote = await approveQuote(session.user.email, id);
  if (!quote) {
    return NextResponse.json({ error: "Quote not found or already approved" }, { status: 404 });
  }

  const invoice: Invoice = {
    id: `INV-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    service: quote.service,
    amount: quote.amount,
    date: new Date().toISOString().slice(0, 10),
    status: "pending",
  };

  if (stripe) {
    try {
      const email = session.user.email as string;
      const profile = await getUserProfile(email);
      let stripeCustomerId = profile.stripeCustomerId;
      if (!stripeCustomerId) {
        const customer = await stripe.customers.create({
          email,
          name: (session.user.name as string | undefined) || email,
          metadata: { portalEmail: email },
        }, {
          idempotencyKey: `portal-customer-${email}-${quote.id}`,
        });
        stripeCustomerId = customer.id;
        await updateUserProfile(email, { stripeCustomerId });
      }

      await stripe.invoiceItems.create({
        customer: stripeCustomerId,
        amount: Math.round(quote.amount * 100),
        currency: "cad",
        description: quote.service,
        metadata: { quoteId: quote.id, portalEmail: email },
      }, {
        idempotencyKey: `portal-invoice-item-${quote.id}`,
      });

      const created = await stripe.invoices.create({
        customer: stripeCustomerId,
        collection_method: "send_invoice",
        days_until_due: 30,
        auto_advance: true,
        metadata: { quoteId: quote.id, portalEmail: email },
      }, {
        idempotencyKey: `portal-invoice-${quote.id}`,
      });

      const finalized = await stripe.invoices.finalizeInvoice(created.id, {}, {
        idempotencyKey: `portal-invoice-finalize-${quote.id}`,
      });
      invoice.url = finalized.hosted_invoice_url || undefined;
      invoice.stripeInvoiceId = finalized.id;
    } catch (error) {
      console.error("Stripe invoice creation failed:", error);
      await revertQuoteApproval(session.user.email, quote.id).catch((rollbackError) => {
        console.error("Quote approval rollback failed:", rollbackError);
      });
      return NextResponse.json({ error: "Online invoicing is temporarily unavailable. Please try again later." }, { status: 503 });
    }
  }

  try {
    await addInvoice(session.user.email, invoice);
  } catch (error) {
    console.error("Portal invoice persistence failed:", error);
    await revertQuoteApproval(session.user.email, quote.id).catch((rollbackError) => {
      console.error("Quote approval rollback failed:", rollbackError);
    });
    return NextResponse.json({ error: "Invoice could not be saved. Please contact support before paying." }, { status: 500 });
  }

  return NextResponse.json({ quote, invoice });
}
