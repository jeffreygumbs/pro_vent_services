import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Database, CalendarClock, KeyRound } from "lucide-react";

const items = [
  {
    icon: CalendarClock,
    title: "Scheduling operations",
    text: "Route capacity, staff time off, appointment changes, and operational job management are performed in ServiceMonster. This portal intentionally treats ServiceMonster as the scheduling source of truth.",
  },
  {
    icon: Database,
    title: "Portal data",
    text: "Client profiles, portal quotes, invoices, messages, and online-booking mirrors are stored in the production PostgreSQL database.",
  },
  {
    icon: KeyRound,
    title: "Administrator access",
    text: "Admin users are provisioned through the audited server-side admin script. Public signup cannot grant administrator privileges.",
  },
  {
    icon: ShieldCheck,
    title: "Security configuration",
    text: "Authentication email, trusted origins, Stripe webhooks, database secrets, and deployment domains are controlled through environment variables rather than browser-accessible settings.",
  },
];

export default function ManagementSettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Management Settings</h2>
        <p className="text-muted-foreground">
          Operational configuration is intentionally server-managed for security and auditability.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <Card key={item.title} className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <item.icon className="h-5 w-5 text-primary" />
                {item.title}
              </CardTitle>
              <CardDescription>{item.text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="border-primary/20 bg-primary/5 shadow-soft">
        <CardHeader>
          <CardTitle className="text-lg">Need a configuration change?</CardTitle>
          <CardDescription>
            Changes to production secrets, admin access, deployment domains, ServiceMonster capacity, or Stripe webhooks must be made by an authorized operator through the deployment platform and documented in the operational change log.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          This avoids exposing sensitive tenant, credential, or integration controls in a browser-accessible admin interface.
        </CardContent>
      </Card>
    </div>
  );
}
