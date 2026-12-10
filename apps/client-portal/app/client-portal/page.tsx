"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Wrench,
  FileText,
  CreditCard,
  ArrowRight,
  MessageSquare,
  TrendingUp,
} from "lucide-react";

type DashboardData = {
  user: {
    name: string;
    company: string;
    address?: {
      street: string;
      street2?: string;
      city: string;
      province: string;
      postalCode: string;
      country?: string;
    };
  };
  stats: {
    totalJobs: number;
    activeQuotes: number;
    pendingInvoices: number;
    nextVisit: string;
  };
  jobs: { id: string; service: string; date: string; status: "scheduled" | "completed" | "in-progress" }[];
  quotes: { id: string; service: string; amount: number; status: "pending" | "approved" | "declined" }[];
  messages: { id: string; from: string; text: string; time: string }[];
};

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    "in-progress": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    declined: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] ?? "bg-muted text-muted-foreground"}`}>
      {status.replace("-", " ")}
    </span>
  );
}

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

export default function ClientDashboardPage() {
  const [data, setData] = React.useState<DashboardData | null>(null);

  React.useEffect(() => {
    fetch("/api/client/dashboard")
      .then((r) => r.json())
      .then(setData)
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
        <h2 className="text-3xl font-bold tracking-tight">Welcome back, {data.user.name}</h2>
        <p className="text-muted-foreground">{data.user.company}</p>
      </motion.div>

      {data.user.address && (
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg">Service Address</CardTitle>
            <CardDescription>The address on file for your account</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              {data.user.address.street}
              {data.user.address.street2 && <>, {data.user.address.street2}</>}
              <br />
              {data.user.address.city}, {data.user.address.province} {data.user.address.postalCode}
              {data.user.address.country && <>, {data.user.address.country}</>}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Jobs" value={data.stats.totalJobs} icon={Wrench} href="/client-portal/jobs" />
        <StatCard title="Active Quotes" value={data.stats.activeQuotes} icon={FileText} href="/client-portal/quotes" />
        <StatCard title="Pending Invoices" value={data.stats.pendingInvoices} icon={CreditCard} href="/client-portal/invoices" />
        <StatCard title="Next Visit" value={data.stats.nextVisit} icon={Calendar} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Upcoming Jobs</CardTitle>
              <CardDescription>Your scheduled HVAC services</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/client-portal/jobs">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.jobs.slice(0, 4).map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between rounded-lg border border-border/40 p-4 transition-colors hover:bg-muted/30"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-md bg-primary/10 p-2 text-primary">
                      <Wrench className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">{job.service}</p>
                      <p className="text-sm text-muted-foreground">{job.date}</p>
                    </div>
                  </div>
                  <StatusBadge status={job.status} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Get things done fast</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full justify-start gap-2">
              <Link href="/services-quote-form">
                <FileText className="h-4 w-4" /> Request a Quote
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/client-portal/invoices">
                <CreditCard className="h-4 w-4" /> Pay Invoice
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/contact">
                <MessageSquare className="h-4 w-4" /> Contact Support
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start gap-2">
              <Link href="/client-portal/settings">
                <TrendingUp className="h-4 w-4" /> Account Settings
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Recent Quotes</CardTitle>
              <CardDescription>Latest estimates for your properties</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/client-portal/quotes">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.quotes.slice(0, 4).map((quote) => (
                <div
                  key={quote.id}
                  className="flex items-center justify-between rounded-lg border border-border/40 p-3"
                >
                  <div>
                    <p className="font-medium">{quote.service}</p>
                    <p className="text-sm text-muted-foreground">Quote #{quote.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {quote.id.startsWith("CQ-") && quote.amount === 0
                        ? "Custom bid"
                        : `$${quote.amount.toLocaleString()}`}
                    </p>
                    <StatusBadge status={quote.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-lg">Messages</CardTitle>
            <CardDescription>Updates from Pro-Vent</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.messages.slice(0, 3).map((message) => (
                <div
                  key={message.id}
                  className="flex items-start gap-3 rounded-lg border border-border/40 p-3"
                >
                  <div className="mt-0.5 rounded-full bg-primary/10 p-1.5 text-primary">
                    <MessageSquare className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{message.from}</p>
                    <p className="text-sm text-muted-foreground">{message.text}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">{message.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
