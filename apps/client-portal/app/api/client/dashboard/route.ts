import { NextRequest, NextResponse } from "next/server";
import { getSession } from "../session";
import { getDashboard } from "@/lib/portal/store";

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getDashboard(session.user.email as string);
  return NextResponse.json(data);
}
