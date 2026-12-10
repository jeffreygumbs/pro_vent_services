"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ClientTable } from "../_components/client-table";

import type { Address } from "@/lib/portal/store";

type Client = {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  address?: Address;
  type?: "individual" | "company";
  totalJobs: number;
  pendingInvoices: number;
  activeQuotes: number;
};

export default function ClientsPage() {
  const [clients, setClients] = React.useState<Client[] | null>(null);

  React.useEffect(() => {
    fetch("/api/management/clients")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load clients");
        return r.json();
      })
      .then((data) => setClients(Array.isArray(data) ? data : []))
      .catch(() => setClients([]));
  }, []);

  if (!clients) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-3xl font-bold tracking-tight">Clients</h2>
        <p className="text-muted-foreground">Manage and view all client accounts.</p>
      </motion.div>

      <ClientTable
        clients={clients}
        title="All Clients"
        description={`${clients.length} client${clients.length === 1 ? "" : "s"} on the platform`}
      />
    </div>
  );
}
