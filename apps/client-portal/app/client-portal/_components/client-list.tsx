"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const statusStyles: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "in-progress": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  declined: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  paid: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  unread: "bg-primary/10 text-primary",
  read: "bg-muted text-muted-foreground",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        statusStyles[status] ?? "bg-muted text-muted-foreground"
      }`}
    >
      {status.replace("-", " ")}
    </span>
  );
}

export type Column = { key: string; label: string; format?: (value: unknown) => string; render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode };

export function ClientList({
  endpoint,
  title,
  description,
  columns,
}: {
  endpoint: string;
  title: string;
  description: string;
  columns: Column[];
}) {
  const [rows, setRows] = React.useState<Record<string, unknown>[] | null>(null);

  React.useEffect(() => {
    fetch(endpoint)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      })
      .then((data: unknown) => setRows(Array.isArray(data) ? (data as Record<string, unknown>[]) : []))
      .catch(() => setRows([]));
  }, [endpoint]);

  if (!rows) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center gap-3">
        <Button asChild variant="outline" size="icon" className="shrink-0">
          <Link href="/client-portal">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back to dashboard</span>
          </Link>
        </Button>
        <div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No items found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  {columns.map((c) => (
                    <th key={c.key} className="py-2 pr-4 text-left font-medium text-muted-foreground">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-b last:border-0">
                    {columns.map((c) => (
                      <td key={c.key} className="py-3 pr-4">
                        {c.render ? (
                          c.render(row[c.key], row)
                        ) : c.key === "status" && typeof row[c.key] === "string" ? (
                          <StatusBadge status={row[c.key] as string} />
                        ) : c.format ? (
                          c.format(row[c.key])
                        ) : (
                          String(row[c.key] ?? "-")
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
