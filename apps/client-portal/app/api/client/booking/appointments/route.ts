import { NextRequest, NextResponse } from "next/server";
import { getSession } from "../../session";
import { getAppointments, recordAppointment } from "@/lib/booking/store";
import { getStore } from "@/lib/portal/store";
import { findServiceMonsterRouteForSlot, submitServiceMonsterWebLead } from "@/lib/service-monster";
import { rateLimitResponse } from "@/lib/security/rate-limit";
import { withAdvisoryLock } from "@/lib/db";

const BOOKABLE_SERVICES = new Set([
  "Residential Duct Cleaning",
  "Dryer Vent Cleaning",
  "HVAC System Sanitizing",
]);
const DEFAULT_BOOKING_DURATION_HOURS = 3;

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || "Portal",
    lastName: parts.slice(1).join(" ") || "Client",
  };
}

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const appointments = await getAppointments(session.user.email as string);
  return NextResponse.json(appointments);
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body?.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) || !body?.time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.time) || !body?.service) {
    return NextResponse.json({ error: "Date, time and service required" }, { status: 400 });
  }

  if (!BOOKABLE_SERVICES.has(body.service)) {
    return NextResponse.json(
      { error: "This service requires a scoped quote. Please use the website quote or commercial bid form." },
      { status: 400 },
    );
  }

  const email = (session.user.email as string).toLowerCase();
  const limited = await rateLimitResponse({
    action: "client-booking",
    identifier: email,
    windowSeconds: 60 * 60,
    max: 10,
    requestHeaders: request.headers,
  });
  if (limited) return limited;

  const store = await getStore();
  const profile = store[email]?.user;

  if (!profile?.phone || !profile.address?.street || !profile.address.city || !profile.address.province || !profile.address.postalCode) {
    return NextResponse.json(
      { error: "Your portal profile is missing a phone number or service address. Please submit the residential quote form once so we can book online safely." },
      { status: 400 },
    );
  }

  const phone = profile.phone!;
  const address = profile.address!;

  try {
    const result = await withAdvisoryLock(`booking:${body.date}:${body.time}`, async () => {
      const routeID = await findServiceMonsterRouteForSlot(body.date, body.time, DEFAULT_BOOKING_DURATION_HOURS);
      if (!routeID) {
        return { error: "Slot no longer available" as const };
      }

      const displayName = (session.user.name as string) || profile.name || email;
      const { firstName, lastName } = splitName(displayName);
      const selectedTime = `${body.date}T${body.time}:00`;

      await submitServiceMonsterWebLead({
        firstName,
        lastName,
        phone,
        email,
        address1: `${address.street}${address.street2 ? `, ${address.street2}` : ""}`,
        city: address.city,
        province: address.province,
        postalCode: address.postalCode,
        country: address.country || "Canada",
        note: `Client portal online booking
Service: ${body.service}
Selected time: ${selectedTime}`,
        source: "Client Portal Booking",
        leadSourceName: "Client Portal",
        services: body.service,
        preferredTime: `${body.date} at ${body.time}`,
        selectedTime,
        duration: DEFAULT_BOOKING_DURATION_HOURS,
        routeID,
        notifyClient: false,
      });

      const appointment = await recordAppointment({
        email,
        name: displayName,
        service: body.service,
        date: body.date,
        time: body.time,
      });
      return { appointment };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }
    return NextResponse.json(result.appointment);
  } catch (error) {
    console.error("Client portal booking error:", error);
    return NextResponse.json(
      { error: "Could not book this slot" },
      { status: 502 },
    );
  }
}
