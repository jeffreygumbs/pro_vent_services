import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "../session";
import { isAdminSession } from "@/lib/auth/server-session";
import { getAllJobs, updateJobStatus } from "@/lib/management/store";
import { rateLimitResponse } from "@/lib/security/rate-limit";

const updateSchema = z.object({
  id: z.string().trim().min(1).max(80),
  status: z.enum(["scheduled", "completed", "in-progress"]),
});

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const data = await getAllJobs();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limited = await rateLimitResponse({
    action: "management-job-update",
    identifier: session.user.email,
    windowSeconds: 60 * 60,
    max: 120,
    requestHeaders: request.headers,
  });
  if (limited) return limited;

  try {
    const parsed = updateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid job update" }, { status: 400 });
    }
    await updateJobStatus(parsed.data.id, parsed.data.status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Management job update failed:", err);
    return NextResponse.json({ error: "Job update failed" }, { status: 500 });
  }
}
