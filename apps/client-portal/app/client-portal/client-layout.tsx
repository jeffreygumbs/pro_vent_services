"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Wrench,
  FileText,
  CreditCard,
  MessageSquare,
  Settings,
  Menu,
  User,
  LogOut,
  Calendar,
} from "lucide-react";

const nav = [
  { name: "Dashboard", href: "/client-portal", icon: LayoutDashboard },
  { name: "My Jobs", href: "/client-portal/jobs", icon: Wrench },
  { name: "Quotes", href: "/client-portal/quotes", icon: FileText },
  { name: "Book Now", href: "/client-portal/booking", icon: Calendar },
  { name: "Invoices", href: "/client-portal/invoices", icon: CreditCard },
  { name: "Messages", href: "/client-portal/messages", icon: MessageSquare },
  { name: "Settings", href: "/client-portal/settings", icon: Settings },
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

export default function ClientPortalShell({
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
          <Link href="/client-portal" className="flex items-center">
            <Image
              src="/logo/Pro-Vent-Services-Logo.svg"
              alt="Pro-Vent Services Logo"
              width={150}
              height={40}
              className="w-auto h-8"
              priority
            />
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
                  <Link href="/client-portal" className="flex items-center">
                    <Image
                      src="/logo/Pro-Vent-Services-Logo.svg"
                      alt="Pro-Vent Services Logo"
                      width={150}
                      height={40}
                      className="w-auto h-8"
                      priority
                    />
                  </Link>
                </div>
                <SidebarNav onSelect={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <h1 className="text-lg font-semibold tracking-tight">Client Portal</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium">
                {session?.user?.name || session?.user?.email}
              </span>
            </div>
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
