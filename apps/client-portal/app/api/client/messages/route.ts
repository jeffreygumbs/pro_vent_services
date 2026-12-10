import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "../session";
import { getMessages, addMessage } from "@/lib/portal/store";
import { rateLimitResponse } from "@/lib/security/rate-limit";

const messageSchema = z.object({
  subject: z.string().trim().min(2).max(160),
  text: z.string().trim().min(2).max(4000),
});

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getMessages(session.user.email as string);
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = await rateLimitResponse({
    action: "client-message",
    identifier: session.user.email,
    windowSeconds: 60 * 60,
    max: 20,
    requestHeaders: request.headers,
  });
  if (limited) return limited;

  try {
    const parsed = messageSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
    }

    const message = {
      id: `MSG-${crypto.randomUUID()}`,
      from: (session.user.name as string) || "Client",
      subject: parsed.data.subject,
      text: parsed.data.text,
      time: new Date().toISOString(),
      status: "unread" as const,
    };

    await addMessage(session.user.email as string, message);
    return NextResponse.json(message);
  } catch (err) {
    console.error("Client message failed:", err);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
