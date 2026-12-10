"use client";

import { Button } from "@/components/ui/button";
import { ClientList } from "../_components/client-list";

export default function InvoicesPage() {
  return (
    <ClientList
      endpoint="/api/client/invoices"
      title="Invoices"
      description="Current and past invoices for HVAC services"
      columns={[
        { key: "id", label: "Invoice #" },
        { key: "service", label: "Service" },
        { key: "date", label: "Date" },
        { key: "amount", label: "Amount", format: (v: unknown) => `$${Number(v).toLocaleString()}` },
        { key: "status", label: "Status" },
        {
          key: "actions",
          label: "Actions",
          render: (_: unknown, row: Record<string, unknown>) =>
            row.status === "pending" && row.url ? (
              <Button size="sm" variant="outline" asChild>
                <a href={row.url as string} target="_blank" rel="noreferrer">
                  Pay
                </a>
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            ),
        },
      ]}
    />
  );
}
