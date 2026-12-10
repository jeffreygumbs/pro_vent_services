"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Users,
  Wrench,
  FileText,
  CreditCard,
  MessageSquare,
  Settings,
  Menu,
  Shield,
  LogOut,
  Calendar,
  Route,
} from "lucide-react";

const nav = [
  { name: "Dashboard", href: "/management-portal", icon: LayoutDashboard },
  { name: "Clients", href: "/management-portal/clients", icon: Users },
  { name: "Jobs", href: "/management-portal/jobs", icon: Wrench },
  { name: "Route Planner", href: "/management-portal/route-planner", icon: Route },
  { name: "Availability", href: "/management-portal/availability", icon: Calendar },
  { name: "Quotes", href: "/management-portal/quotes", icon: FileText },
  { name: "Invoices", href: "/management-portal/invoices", icon: CreditCard },
  { name: "Messages", href: "/management-portal/messages", icon: MessageSquare },
  { name: "Settings", href: "/management-portal/settings", icon: Settings },
];

function SidebarNav({ onSelect }: { onSelect?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1 p-4">
      {nav.map((item) => {
        const active =
          pathname === item.href || pathname?.startsWith(item.href + "/");
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onSelect}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-soft"
                : "text-foreground/80 hover:bg-primary/10 hover:text-foreground"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

export default function ManagementPortalShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    if (!isPending && !session) {
      router.replace("/auth/signin");
    }
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-muted/20">
      <aside className="hidden lg:flex w-64 flex-col border-r border-border/40 bg-card">
        <div className="flex h-16 items-center gap-3 px-6 border-b border-border/40">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Shield className="h-5 w-5" />
          </div>
          <Link href="/management-portal" className="font-bold tracking-tight">
            Pro-Vent Manage
          </Link>
        </div>
        <SidebarNav />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/40 bg-background/80 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="outline" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="flex h-16 items-center gap-3 px-6 border-b border-border/40">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Shield className="h-5 w-5" />
                  </div>
                  <Link href="/management-portal" className="font-bold tracking-tight">
                    Pro-Vent Manage
                  </Link>
                </div>
                <SidebarNav onSelect={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <h1 className="text-lg font-semibold tracking-tight">Management Portal</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 sm:flex">
              <span className="text-sm font-medium capitalize">
                {session?.user?.name || session?.user?.email}
              </span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {(session?.user as { role?: string } | undefined)?.role || "admin"}
              </span>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => authClient.signOut().then(() => { window.location.href = "/"; })}
              className="gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
