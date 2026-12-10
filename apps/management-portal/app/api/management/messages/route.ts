import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "../session";
import { isAdminSession, sessionUser } from "@/lib/auth/server-session";
import { getAllMessages, updateMessageStatus } from "@/lib/management/store";
import { addMessage } from "@/lib/portal/store";
import { rateLimitResponse } from "@/lib/security/rate-limit";

const mutationSchema = z.object({
  clientEmail: z.string().trim().email().max(254).optional(),
  subject: z.string().trim().min(2).max(160).optional(),
  text: z.string().trim().min(2).max(4000).optional(),
  id: z.string().trim().min(1).max(80).optional(),
  status: z.enum(["read", "unread"]).optional(),
});

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const data = await getAllMessages();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email || !isAdminSession(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limited = await rateLimitResponse({
    action: "management-message-mutation",
    identifier: session.user.email,
    windowSeconds: 60 * 60,
    max: 120,
    requestHeaders: request.headers,
  });
  if (limited) return limited;

  try {
    const parsed = mutationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid message mutation" }, { status: 400 });
    }
    const body = parsed.data;

    if (body.clientEmail && body.subject && body.text) {
      const message = {
        id: `MSG-${crypto.randomUUID()}`,
        from: sessionUser(session)?.name || "Pro-Vent Team",
        subject: body.subject,
        text: body.text,
        time: new Date().toISOString(),
        status: "unread" as const,
      };
      await addMessage(body.clientEmail.toLowerCase(), message);
      return NextResponse.json(message);
    }

    if (!body.id || !body.status) {
      return NextResponse.json({ error: "Message id and status are required" }, { status: 400 });
    }
    await updateMessageStatus(body.id, body.status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Management message mutation failed:", err);
    return NextResponse.json({ error: "Message update failed" }, { status: 500 });
  }
}
