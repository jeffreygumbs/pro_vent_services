import { NextRequest, NextResponse } from "next/server";
import { getSession } from "../session";
import { getAllAppointments } from "@/lib/booking/store";
import { getServiceMonsterResidentialAvailability } from "@/lib/service-monster";

function todayKey() {
  return new Date().toISOString().split("T")[0];
}

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if ((session.user as { role?: string }).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || todayKey();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Date must use YYYY-MM-DD format" }, { status: 400 });
  }

  try {
    const [slots, appointments] = await Promise.all([
      getServiceMonsterResidentialAvailability(date, 3),
      getAllAppointments(),
    ]);

    return NextResponse.json({
      availability: { [date]: slots.map((slot) => slot.startTime) },
      appointments,
      source: "ServiceMonster",
    });
  } catch (error) {
    console.error("Management availability error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load ServiceMonster availability" },
      { status: 502 },
    );
  }
}

export async function POST() {
  return NextResponse.json(
    { error: "Availability is managed directly in ServiceMonster. This portal is read-only for schedule capacity." },
    { status: 410 },
  );
}
