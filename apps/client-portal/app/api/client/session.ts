import { type NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/server-session";

export async function getSession(req: NextRequest) {
  return getSessionFromRequest(req);
}
