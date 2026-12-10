"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClientTable } from "./_components/client-table";
import {
  Users,
  Wrench,
  FileText,
  CreditCard,
  MessageSquare,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

type DashboardData = {
  totalClients: number;
  totalJobs: number;
  activeQuotes: number;
  pendingInvoices: number;
  totalMessages: number;
  clients: {
    id: string;
    name: string;
    email: string;
    company: string;
    type?: "individual" | "company";
    totalJobs: number;
    pendingInvoices: number;
    activeQuotes: number;
  }[];
};

function StatCard({
  title,
  value,
  icon: Icon,
  href,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  href?: string;
}) {
  return (
    <Card className="relative overflow-hidden shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-glow">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="rounded-md bg-primary/10 p-2 text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        {href && (
          <Button asChild variant="link" className="h-auto p-0 text-xs text-primary">
            <Link href={href}>
              View <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function ManagementDashboardPage() {
  const [data, setData] = React.useState<DashboardData | null>(null);

  React.useEffect(() => {
    fetch("/api/management/dashboard")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load dashboard");
        return r.json();
      })
      .then((payload) => {
        if (!payload || !Array.isArray(payload.clients)) {
          throw new Error("Invalid dashboard data");
        }
        setData(payload);
      })
      .catch(() => setData(null));
  }, []);

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-3xl font-bold tracking-tight">Management Dashboard</h2>
        <p className="text-muted-foreground">Overview of clients, jobs, quotes, and invoices.</p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Clients" value={data.totalClients ?? 0} icon={Users} href="/management-portal/clients" />
        <StatCard title="Total Jobs" value={data.totalJobs ?? 0} icon={Wrench} />
        <StatCard title="Active Quotes" value={data.activeQuotes ?? 0} icon={FileText} href="/management-portal/quotes" />
        <StatCard title="Pending Invoices" value={data.pendingInvoices ?? 0} icon={CreditCard} href="/management-portal/invoices" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ClientTable clients={data.clients?.slice(0, 5) ?? []} showViewAll />
        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full justify-start gap-2">
              <Link href="/management-portal/clients">
                <Users className="h-4 w-4" /> View All Clients
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/management-portal/invoices">
                <CreditCard className="h-4 w-4" /> Review Invoices
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/management-portal/quotes">
                <FileText className="h-4 w-4" /> Review Quotes
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/management-portal/messages">
                <MessageSquare className="h-4 w-4" /> View Messages
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/management-portal/settings">
                <TrendingUp className="h-4 w-4" /> Settings
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
