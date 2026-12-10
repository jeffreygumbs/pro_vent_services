"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

type Client = { name: string; email: string };
type Quote = { id: string; client: string; clientEmail: string; service: string; amount: number; status: string };

export function CreateInvoiceForm({ onSuccess, onCancel }: { onSuccess?: () => void; onCancel?: () => void }) {
  const [clients, setClients] = React.useState<Client[]>([]);
  const [quotes, setQuotes] = React.useState<Quote[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [fetching, setFetching] = React.useState(true);

  const [clientEmail, setClientEmail] = React.useState("");
  const [service, setService] = React.useState("");
  const [date, setDate] = React.useState(new Date().toISOString().split("T")[0]);
  const [amount, setAmount] = React.useState("");
  const [status, setStatus] = React.useState<"paid" | "pending">("pending");
  const [quoteId, setQuoteId] = React.useState("");

  React.useEffect(() => {
    async function load() {
      try {
        const [clientsRes, quotesRes] = await Promise.all([
          fetch("/api/management/clients"),
          fetch("/api/management/quotes"),
        ]);
        if (clientsRes.ok) setClients(await clientsRes.json());
        if (quotesRes.ok) {
          const data = await quotesRes.json();
          setQuotes(Array.isArray(data) ? data.filter((q: Quote) => q.status === "approved" && !(q.id.startsWith("CQ-") && q.amount === 0)) : []);
        }
      } finally {
        setFetching(false);
      }
    }
    load();
  }, []);

  React.useEffect(() => {
    const quote = quotes.find((q) => q.id === quoteId);
    if (quote) {
      setClientEmail(quote.clientEmail);
      setService(quote.service);
      setAmount(quote.amount.toString());
    }
  }, [quoteId, quotes]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientEmail || !service || !amount || !date) return;

    setLoading(true);
    try {
      const res = await fetch("/api/management/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          clientEmail,
          invoice: {
            service,
            date,
            amount: Number(amount),
            status,
            quoteId: quoteId || undefined,
          },
        }),
      });

      if (res.ok) {
        setClientEmail("");
        setService("");
        setDate(new Date().toISOString().split("T")[0]);
        setAmount("");
        setQuoteId("");
        setStatus("pending");
        onSuccess?.();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <Card className="bg-muted/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Client</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label>Existing Client</Label>
              <Select onValueChange={setClientEmail} value={clientEmail}>
                <SelectTrigger>
                  <SelectValue placeholder="Select or search by client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.email} value={c.email}>
                      {c.name} ({c.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientEmail">Client Email</Label>
              <Input
                id="clientEmail"
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@example.com"
                required
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2">
          <Label>Link to Approved Quote (optional)</Label>
          <Select onValueChange={setQuoteId} value={quoteId}>
            <SelectTrigger>
              <SelectValue placeholder="Select an approved quote" />
            </SelectTrigger>
            <SelectContent>
              {fetching ? (
                <SelectItem value="loading" disabled>
                  Loading...
                </SelectItem>
              ) : quotes.length === 0 ? (
                <SelectItem value="none" disabled>
                  No approved quotes
                </SelectItem>
              ) : (
                quotes.map((q) => (
                  <SelectItem key={q.id} value={q.id}>
                    {q.id} — {q.client} — ${q.amount.toFixed(2)}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="service">Service</Label>
            <Input
              id="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="Air Duct Cleaning"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Invoice Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select onValueChange={(value) => setStatus(value as "paid" | "pending")} value={status}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading || !clientEmail || !service || !amount}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...
              </>
            ) : (
              "Create Invoice"
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
