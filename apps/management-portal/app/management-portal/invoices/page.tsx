"use client";

import * as React from "react";
import { motion } from "motion/react";
import { GenericTable } from "../_components/generic-table";
import { CreateInvoiceForm } from "../_components/create-invoice-form";
import { Button } from "@/components/ui/button";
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
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Invoice = {
  id: string;
  client: string;
  service: string;
  date: string;
  amount: number;
  status: "paid" | "pending";
  quoteId?: string;
};

export default function InvoicesManagementPage() {
  const [invoices, setInvoices] = React.useState<Invoice[] | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(null);

  async function fetchInvoices() {
    const res = await fetch("/api/management/invoices");
    if (res.ok) {
      const data = await res.json();
      setInvoices(Array.isArray(data) ? (data as Invoice[]) : []);
    } else {
      setInvoices([]);
    }
  }

  React.useEffect(() => {
    fetchInvoices();
  }, []);

  if (!invoices) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const totalValue = invoices.reduce((sum, i) => sum + i.amount, 0);
  const paidValue = invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + i.amount, 0);
  const pendingValue = invoices
    .filter((i) => i.status === "pending")
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-3xl font-bold tracking-tight">Invoices Management</h2>
        <p className="text-muted-foreground">Track and update client invoices.</p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Invoices</CardDescription>
            <CardTitle className="text-2xl">{invoices.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Invoiced</CardDescription>
            <CardTitle className="text-2xl">${totalValue.toFixed(2)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Paid</CardDescription>
            <CardTitle className="text-2xl">${paidValue.toFixed(2)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending</CardDescription>
            <CardTitle className="text-2xl">${pendingValue.toFixed(2)}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={() => setCreateOpen(true)}>Create Invoice</Button>
      </div>

      <GenericTable
        title="All Invoices"
        description={`${invoices.length} invoice${invoices.length === 1 ? "" : "s"} across clients`}
        items={invoices}
        columns={[
          { key: "id", label: "Invoice ID" },
          { key: "client", label: "Client" },
          { key: "quoteId", label: "Quote ID" },
          { key: "service", label: "Service" },
          { key: "date", label: "Date" },
          { key: "amount", label: "Amount" },
        ]}
        statusOptions={["paid", "pending"]}
        api="/api/management/invoices"
        onUpdate={fetchInvoices}
        actions={(invoice) => (
          <Button size="sm" variant="outline" onClick={() => setSelectedInvoice(invoice)}>
            View
          </Button>
        )}
      />

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-2xl">Create Invoice</SheetTitle>
            <SheetDescription>
              Create a new invoice for an existing client or a new client email.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            <CreateInvoiceForm
              onSuccess={() => {
                setCreateOpen(false);
                fetchInvoices();
              }}
              onCancel={() => setCreateOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      {selectedInvoice && (
        <Sheet open onOpenChange={() => setSelectedInvoice(null)}>
          <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-2xl">{selectedInvoice.id}</SheetTitle>
              <SheetDescription>
                {selectedInvoice.service} — {selectedInvoice.client}
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Invoice Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p><strong>Client:</strong> {selectedInvoice.client}</p>
                  <p><strong>Service:</strong> {selectedInvoice.service}</p>
                  <p><strong>Date:</strong> {selectedInvoice.date}</p>
                  <p><strong>Amount:</strong> ${selectedInvoice.amount.toFixed(2)}</p>
                  <p><strong>Status:</strong> {selectedInvoice.status}</p>
                  {selectedInvoice.quoteId && (
                    <p><strong>Linked Quote:</strong> {selectedInvoice.quoteId}</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
