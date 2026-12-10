"use client";

import { Button } from "@/components/ui/button";
import { ClientList } from "../_components/client-list";

export default function QuotesPage() {
  return (
    <ClientList
      endpoint="/api/client/quotes"
      title="Quotes"
      description="Service estimates and proposals for your review"
      columns={[
        { key: "id", label: "Quote #" },
        { key: "service", label: "Service" },
        { key: "property", label: "Property" },
        {
          key: "amount",
          label: "Amount",
          render: (v: unknown, row: Record<string, unknown>) =>
            String(row.id).startsWith("CQ-") && Number(v) === 0
              ? "Custom bid pending"
              : `$${Number(v).toLocaleString()}`,
        },
        { key: "status", label: "Status" },
        {
          key: "actions",
          label: "Actions",
          render: (_: unknown, row: Record<string, unknown>) =>
            row.status === "pending" && !(String(row.id).startsWith("CQ-") && Number(row.amount) === 0) ? (
              <Button
                size="sm"
                onClick={async () => {
                  await fetch(`/api/client/quotes/${row.id}/approve`, { method: "POST" });
                  window.location.href = "/client-portal/invoices";
                }}
              >
                Approve
              </Button>
            ) : null,
        },
      ]}
    />
  );
}
