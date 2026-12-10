import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Mail, MapPin, Phone, User } from "lucide-react";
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

export function ClientTable({
  clients,
  title = "Clients",
  description = "All clients and their current activity",
  showViewAll = false,
}: {
  clients: Client[];
  title?: string;
  description?: string;
  showViewAll?: boolean;
}) {
  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {showViewAll && (
          <Button asChild variant="outline" size="sm">
            <a href="/management-portal/clients">View all</a>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Client</th>
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Type</th>
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Company</th>
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Jobs</th>
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Pending Invoices</th>
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Active Quotes</th>
                <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b last:border-0">
                  <td className="py-3 pr-4">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        {client.type === "company" ? (
                          <Building2 className="h-3.5 w-3.5" />
                        ) : (
                          <User className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-medium">{client.name}</p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {client.email}
                        </p>
                        {client.phone && (
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {client.phone}
                          </p>
                        )}
                        {client.address && (
                          <p className="flex items-start gap-1 text-xs text-muted-foreground">
                            <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                            <span className="break-words">
                              {client.address.street}
                              {client.address.street2 && `, ${client.address.street2}`}
                              {`, ${client.address.city}, ${client.address.province} ${client.address.postalCode}`}
                              {client.address.country && `, ${client.address.country}`}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {client.type === "company" ? "Company" : "Individual"}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      {client.company || "—"}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-medium">{client.totalJobs}</td>
                  <td className="py-3 pr-4 font-medium">{client.pendingInvoices}</td>
                  <td className="py-3 pr-4 font-medium">{client.activeQuotes}</td>
                  <td className="py-3 pr-4">
                    {client.pendingInvoices > 0 || client.activeQuotes > 0 ? (
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        Idle
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
