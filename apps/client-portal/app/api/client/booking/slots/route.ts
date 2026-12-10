import { NextRequest, NextResponse } from "next/server";
import { getSession } from "../../session";
import { getServiceMonsterResidentialAvailability } from "@/lib/service-monster";

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Date required in YYYY-MM-DD format" }, { status: 400 });
  }

  try {
    const slots = await getServiceMonsterResidentialAvailability(date, 3);
    return NextResponse.json(slots.map((slot) => slot.startTime));
  } catch (error) {
    console.error("Client portal availability error:", error);
    return NextResponse.json({ error: "Live availability is temporarily unavailable" }, { status: 502 });
  }
}
