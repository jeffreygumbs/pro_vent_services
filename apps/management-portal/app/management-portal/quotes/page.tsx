"use client";

import * as React from "react";
import { motion } from "motion/react";
import { GenericTable } from "../_components/generic-table";
import { Button } from "@/components/ui/button";
import { ManagementQuoteForm } from "../_components/management-quote-form";
import { Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

type Quote = {
  id: string;
  client: string;
  clientEmail: string;
  service: string;
  property: string;
  amount: number;
  status: "pending" | "approved" | "declined";
  details?: {
    quoteType?: "residential" | "commercial";
    furnaces?: string;
    buildingType?: string;
    squareFootage?: string;
    dryerVentCleaning?: boolean;
    dryerVentLocation?: string;
    centralAirConditioning?: string;
    hrv?: string;
    centralVac?: string;
    systemSanitizer?: string;
    additionalNotes?: string;
    preferredDate?: string;
    companyName?: string;
    serviceInterests?: string[];
    rtuCount?: string;
    muaCount?: string;
    fanCoilCount?: string;
    dryerVentCount?: string;
    preferredTiming?: string;
    vendorPortalRequirements?: string;
    siteAccessNotes?: string;
    projectDetails?: string;
  };
  breakdown?: { base: number; gst: number; total: number };
};

export default function QuotesManagementPage() {
  const [quotes, setQuotes] = React.useState<Quote[] | null>(null);
  const [selectedQuote, setSelectedQuote] = React.useState<Quote | null>(null);
  const [open, setOpen] = React.useState(false);

  async function fetchQuotes() {
    const res = await fetch("/api/management/quotes");
    if (res.ok) {
      const data = await res.json();
      setQuotes(Array.isArray(data) ? (data as Quote[]) : []);
    } else {
      setQuotes([]);
    }
  }

  React.useEffect(() => {
    fetchQuotes();
  }, []);

  async function createInvoiceFromQuote(quote: Quote) {
    const today = new Date().toISOString().split("T")[0];
    const res = await fetch("/api/management/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create",
        clientEmail: quote.clientEmail,
        invoice: {
          service: quote.service,
          date: today,
          amount: quote.amount,
          status: "pending",
          quoteId: quote.id,
        },
      }),
    });

    if (res.ok) {
      await fetchQuotes();
    }
  }

  if (!quotes) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const totalValue = quotes.reduce((sum, q) => sum + q.amount, 0);
  const approvedValue = quotes
    .filter((q) => q.status === "approved")
    .reduce((sum, q) => sum + q.amount, 0);
  const pendingCount = quotes.filter((q) => q.status === "pending").length;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Quotes Management</h2>
          <p className="text-muted-foreground">Review, approve, or decline client estimates.</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Quote
        </Button>
      </motion.div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-2xl">Create Quote</SheetTitle>
            <SheetDescription>Build and send a new quote to a client.</SheetDescription>
          </SheetHeader>
          <div className="py-6">
            <ManagementQuoteForm onSuccess={() => { setOpen(false); fetchQuotes(); }} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Quotes</CardDescription>
            <CardTitle className="text-2xl">{quotes.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Value</CardDescription>
            <CardTitle className="text-2xl">${totalValue.toFixed(2)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Approved Value</CardDescription>
            <CardTitle className="text-2xl">${approvedValue.toFixed(2)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Review</CardDescription>
            <CardTitle className="text-2xl">{pendingCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <GenericTable
        title="All Quotes"
        description={`${quotes.length} quote${quotes.length === 1 ? "" : "s"} across clients`}
        items={quotes}
        columns={[
          { key: "id", label: "Quote ID" },
          { key: "client", label: "Client" },
          { key: "service", label: "Service" },
          { key: "property", label: "Property" },
          { key: "amount", label: "Amount" },
        ]}
        statusOptions={["pending", "approved", "declined"]}
        api="/api/management/quotes"
        onUpdate={fetchQuotes}
        actions={(quote) => (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setSelectedQuote(quote)}>
              View
            </Button>
            {quote.status === "approved" && !(quote.id.startsWith("CQ-") && quote.amount === 0) && (
              <Button size="sm" variant="outline" onClick={() => createInvoiceFromQuote(quote)}>
                Create Invoice
              </Button>
            )}
          </div>
        )}
      />

      {selectedQuote && (
        <Sheet open onOpenChange={() => setSelectedQuote(null)}>
          <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-2xl">{selectedQuote.id}</SheetTitle>
              <SheetDescription>
                {selectedQuote.service} — {selectedQuote.client}
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Client & Property</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p><strong>Client:</strong> {selectedQuote.client}</p>
                  <p><strong>Email:</strong> {selectedQuote.clientEmail}</p>
                  <p><strong>Service:</strong> {selectedQuote.service}</p>
                  <p><strong>Property:</strong> {selectedQuote.property}</p>
                </CardContent>
              </Card>

              {selectedQuote.breakdown && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Pricing Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Base</span>
                      <span>${selectedQuote.breakdown.base.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST</span>
                      <span>${selectedQuote.breakdown.gst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-1 mt-1">
                      <span>Total</span>
                      <span>${selectedQuote.breakdown.total.toFixed(2)}</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {selectedQuote.details && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Quote Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm">
                    {selectedQuote.details.quoteType === "commercial" ? (
                      <>
                        {selectedQuote.details.companyName && (
                          <p><strong>Company / Property:</strong> {selectedQuote.details.companyName}</p>
                        )}
                        <p><strong>Building Type:</strong> {selectedQuote.details.buildingType}</p>
                        {selectedQuote.details.squareFootage && (
                          <p><strong>Square Footage:</strong> {selectedQuote.details.squareFootage}</p>
                        )}
                        {selectedQuote.details.serviceInterests && selectedQuote.details.serviceInterests.length > 0 && (
                          <p><strong>Requested Scope:</strong> {selectedQuote.details.serviceInterests.join(", ")}</p>
                        )}
                        {selectedQuote.details.rtuCount && <p><strong>RTUs:</strong> {selectedQuote.details.rtuCount}</p>}
                        {selectedQuote.details.muaCount && <p><strong>MUAs:</strong> {selectedQuote.details.muaCount}</p>}
                        {selectedQuote.details.fanCoilCount && <p><strong>Fan Coils:</strong> {selectedQuote.details.fanCoilCount}</p>}
                        {selectedQuote.details.dryerVentCount && <p><strong>Dryer Vents:</strong> {selectedQuote.details.dryerVentCount}</p>}
                        {selectedQuote.details.preferredTiming && (
                          <p><strong>Preferred Timing:</strong> {selectedQuote.details.preferredTiming}</p>
                        )}
                        {selectedQuote.details.vendorPortalRequirements && (
                          <p><strong>Vendor / Insurance Requirements:</strong> {selectedQuote.details.vendorPortalRequirements}</p>
                        )}
                        {selectedQuote.details.siteAccessNotes && (
                          <p className="whitespace-pre-line"><strong>Site Access Notes:</strong> {selectedQuote.details.siteAccessNotes}</p>
                        )}
                        {selectedQuote.details.projectDetails && (
                          <p className="whitespace-pre-line"><strong>Project Details:</strong> {selectedQuote.details.projectDetails}</p>
                        )}
                      </>
                    ) : (
                      <>
                        {selectedQuote.details.furnaces && <p><strong>Furnaces:</strong> {selectedQuote.details.furnaces}</p>}
                        <p><strong>Building Type:</strong> {selectedQuote.details.buildingType}</p>
                        {selectedQuote.details.squareFootage && (
                          <p><strong>Square Footage:</strong> {selectedQuote.details.squareFootage}</p>
                        )}
                        <p><strong>Dryer Vent Cleaning:</strong> {selectedQuote.details.dryerVentCleaning ? "Yes" : "No"}</p>
                        {selectedQuote.details.dryerVentCleaning && selectedQuote.details.dryerVentLocation && (
                          <p><strong>Dryer Vent Location:</strong> {selectedQuote.details.dryerVentLocation}</p>
                        )}
                        {selectedQuote.details.centralAirConditioning && (
                          <p><strong>Central Air Conditioning:</strong> {selectedQuote.details.centralAirConditioning}</p>
                        )}
                        {selectedQuote.details.hrv && <p><strong>HRV:</strong> {selectedQuote.details.hrv}</p>}
                        {selectedQuote.details.centralVac && <p><strong>Central Vac:</strong> {selectedQuote.details.centralVac}</p>}
                        {selectedQuote.details.systemSanitizer && (
                          <p><strong>System Sanitizer:</strong> {selectedQuote.details.systemSanitizer}</p>
                        )}
                        {selectedQuote.details.preferredDate && (
                          <p><strong>Preferred Date:</strong> {selectedQuote.details.preferredDate}</p>
                        )}
                      </>
                    )}
                    {selectedQuote.details.additionalNotes && (
                      <p className="whitespace-pre-line"><strong>Additional Notes:</strong> {selectedQuote.details.additionalNotes}</p>
                    )}
                  </CardContent>
                </Card>
              )}

              {selectedQuote.status === "approved" && !(selectedQuote.id.startsWith("CQ-") && selectedQuote.amount === 0) && (
                <Button
                  className="w-full"
                  onClick={() => createInvoiceFromQuote(selectedQuote)}
                >
                  Create Invoice
                </Button>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
