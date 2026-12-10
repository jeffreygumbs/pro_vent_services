"use client";

import * as React from "react";
import { format, parseISO } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CalendarClock, Clock, ShieldCheck, Inbox } from "lucide-react";

const statusStyles: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        statusStyles[status] ?? "bg-muted text-muted-foreground"
      }`}
    >
      {status}
    </span>
  );
}

export default function AvailabilityPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [data, setData] = React.useState<{
    availability: Record<string, string[]>;
    appointments: Record<string, unknown>[];
    source?: string;
    error?: string;
  } | null>(null);
  const [loading, setLoading] = React.useState(false);

  const dateString = date ? format(date, "yyyy-MM-dd") : "";
  const slots = data?.availability?.[dateString] ?? [];

  React.useEffect(() => {
    if (!dateString) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/management/availability?date=${dateString}`)
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!res.ok) throw new Error(json?.error || "Failed to load availability");
        return json;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((error) => {
        if (!cancelled) {
          setData({
            availability: { [dateString]: [] },
            appointments: [],
            error: error instanceof Error ? error.message : "Failed to load availability",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dateString]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Staff Availability</h1>
        <p className="text-sm text-muted-foreground">
          Review online-bookable residential slots derived from the live ServiceMonster schedule.
        </p>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 flex items-start gap-3 text-sm">
        <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">ServiceMonster is the source of truth</p>
          <p className="text-muted-foreground">
            Capacity, route hours, time off, and appointment changes must be managed in ServiceMonster. This portal no longer edits a separate fake availability calendar.
          </p>
        </div>
      </div>

      {data?.error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          {data.error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarClock className="h-4 w-4" />
              Select a date
            </CardTitle>
            <CardDescription>Choose a day to inspect public online-bookable capacity.</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              disabled={(d) => d < new Date(new Date().toISOString().split("T")[0])}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Online-bookable times
            </CardTitle>
            <CardDescription>
              Live ServiceMonster capacity for {date ? format(date, "EEEE, MMMM do, yyyy") : "..."}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex h-32 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : slots.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-center">
                <Inbox className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No public online-bookable slots for this date.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {slots.map((time) => (
                  <div key={time} className="rounded-full border px-3 py-1.5 text-sm font-medium">
                    {time}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Portal-Synced Appointments</CardTitle>
          <CardDescription>
            Local mirror of bookings submitted through the client portal. Operational changes must still be made in ServiceMonster.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data === null ? (
            <div className="flex h-24 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : data.appointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No portal-submitted appointments yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Client</th>
                    <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Service</th>
                    <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Date</th>
                    <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Time</th>
                    <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Status</th>
                    <th className="py-2 pr-4 text-left font-medium text-muted-foreground">Operational System</th>
                  </tr>
                </thead>
                <tbody>
                  {data.appointments.map((apt) => (
                    <tr key={apt.id as string} className="border-b last:border-0">
                      <td className="py-3 pr-4">{apt.name as string}</td>
                      <td className="py-3 pr-4">{apt.service as string}</td>
                      <td className="py-3 pr-4">
                        {apt.date ? format(parseISO(apt.date as string), "PP") : "-"}
                      </td>
                      <td className="py-3 pr-4">{apt.time as string}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={apt.status as string} />
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">ServiceMonster</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
