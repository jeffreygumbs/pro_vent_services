import { NextRequest, NextResponse } from "next/server";
import { getSession } from "../session";
import { isAdminSession, sessionUser } from "@/lib/auth/server-session";
import { getManagementDashboard } from "@/lib/management/store";

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const data = await getManagementDashboard();
  return NextResponse.json(data);
}
