"use client";

import * as React from "react";
import { format, isBefore, startOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, CalendarCheck, Clock, CalendarX, CheckCircle2, Inbox } from "lucide-react";

const services = [
  "Residential Duct Cleaning",
  "Dryer Vent Cleaning",
  "HVAC System Sanitizing",
];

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

export default function BookingPage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [service, setService] = React.useState(services[0]);
  const [slots, setSlots] = React.useState<string[] | null>(null);
  const [appointments, setAppointments] = React.useState<Record<string, unknown>[] | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [booking, setBooking] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  const today = React.useMemo(() => startOfDay(new Date()), []);
  const dateString = date ? format(date, "yyyy-MM-dd") : "";
  const isPast = date ? isBefore(startOfDay(date), today) : false;

  React.useEffect(() => {
    if (!dateString || isPast) {
      setSlots([]);
      return;
    }
    setSlots(null);
    fetch(`/api/client/booking/slots?date=${dateString}`)
      .then((r) => r.json())
      .then((data) => setSlots(Array.isArray(data) ? data : []))
      .catch(() => setSlots([]));
  }, [dateString, isPast]);

  React.useEffect(() => {
    fetch("/api/client/booking/appointments")
      .then((r) => r.json())
      .then((data) => setAppointments(Array.isArray(data) ? data : []))
      .catch(() => setAppointments([]));
  }, []);

  async function handleBook(time: string) {
    setBooking(time);
    const res = await fetch("/api/client/booking/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: dateString, time, service }),
    });
    const json = await res.json().catch(() => null);
    setBooking(null);
    if (res.ok && json?.id) {
      setMessage(`Booked ${service} on ${format(date!, "PPP")} at ${time}`);
      const [newSlots, newAppointments] = await Promise.all([
        fetch(`/api/client/booking/slots?date=${dateString}`).then((r) => r.json()),
        fetch("/api/client/booking/appointments").then((r) => r.json()),
      ]);
      setSlots(Array.isArray(newSlots) ? newSlots : []);
      setAppointments(Array.isArray(newAppointments) ? newAppointments : []);
    } else {
      setMessage(json?.error || "Could not book this slot. Please try again.");
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Book a Service</h1>
        <p className="text-sm text-muted-foreground">
          Choose a residential service, select a live ServiceMonster availability date, and pick a time slot. Commercial, boiler, and specialty work should use the quote or commercial bid form.
        </p>
      </div>

      {message && (
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg border p-3 text-sm",
            message.startsWith("Booked")
              ? "border-green-200 bg-green-50 text-green-900 dark:border-green-900/30 dark:bg-green-900/20 dark:text-green-100"
              : "border-destructive/20 bg-destructive/10 text-destructive"
          )}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarCheck className="h-4 w-4" />
              Select a date
            </CardTitle>
            <CardDescription>Pick a day for your appointment.</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              disabled={(d) => isBefore(startOfDay(d), today)}
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Service & Time
            </CardTitle>
            <CardDescription>Choose a service and an open time slot.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="service">Service</Label>
                {date && (
                  <span className="text-xs text-muted-foreground">
                    {format(date, "EEEE, MMMM do, yyyy")}
                  </span>
                )}
              </div>
              <Select value={service} onValueChange={setService} disabled={!date || isPast}>
                <SelectTrigger id="service">
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {date ? (
              <div className="space-y-3">
                <p className="text-sm font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  Available times
                </p>
                {slots === null ? (
                  <div className="flex h-28 items-center justify-center rounded-lg border border-dashed">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : isPast ? (
                  <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center">
                    <CalendarX className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      This date has passed. Choose today or a future date.
                    </p>
                  </div>
                ) : slots.length === 0 ? (
                  <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center">
                    <CalendarX className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      No open slots for this date.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {slots.map((time) => (
                      <Button
                        key={time}
                        variant="outline"
                        size="default"
                        className="h-11 justify-center"
                        disabled={!!booking}
                        onClick={() => handleBook(time)}
                      >
                        {booking === time ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          time
                        )}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center">
                <CalendarCheck className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Please select a date first.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">My Appointments</CardTitle>
          <CardDescription>Upcoming and past scheduled services.</CardDescription>
        </CardHeader>
        <CardContent>
          {appointments === null ? (
            <div className="flex h-28 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="flex h-28 flex-col items-center justify-center gap-2 text-center">
              <Inbox className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No appointments yet.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="py-2.5 pr-4 pl-4 text-left font-medium text-muted-foreground">Service</th>
                    <th className="py-2.5 pr-4 text-left font-medium text-muted-foreground">Date</th>
                    <th className="py-2.5 pr-4 text-left font-medium text-muted-foreground">Time</th>
                    <th className="py-2.5 pr-4 text-left font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt, i) => (
                    <tr
                      key={apt.id as string}
                      className={cn(
                        "border-b last:border-0",
                        i % 2 === 1 && "bg-muted/20"
                      )}
                    >
                      <td className="py-3 pr-4 pl-4 font-medium">{apt.service as string}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{apt.date as string}</td>
                      <td className="py-3 pr-4 text-muted-foreground">{apt.time as string}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={apt.status as string} />
                      </td>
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
