import { headers } from "next/headers";
import { getAuth } from "./server";

type SessionResult = Awaited<ReturnType<ReturnType<typeof getAuth>["api"]["getSession"]>>;
export type PortalAuthSession = NonNullable<SessionResult>;
export type PortalAuthUser = PortalAuthSession["user"] & { role?: string };

type RequestWithHeaders = { headers: Headers };

function configuredBaseURL(request?: RequestWithHeaders) {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_URL or NEXT_PUBLIC_APP_URL must be configured in production");
  }

  const host = request?.headers.get("host");
  if (host) return `http://${host}`;
  return "http://localhost:4201";
}

export async function getSessionFromRequest(request: RequestWithHeaders): Promise<SessionResult> {
  try {
    const auth = getAuth(configuredBaseURL(request));
    return await auth.api.getSession({ headers: request.headers });
  } catch (error) {
    console.error("Session validation failed:", error);
    return null;
  }
}

export async function getServerSession(): Promise<SessionResult> {
  try {
    const requestHeaders = await headers();
    const auth = getAuth(configuredBaseURL({ headers: requestHeaders }));
    return await auth.api.getSession({ headers: requestHeaders });
  } catch (error) {
    console.error("Server session validation failed:", error);
    return null;
  }
}

export function sessionUser(session: SessionResult): PortalAuthUser | null {
  return (session?.user as PortalAuthUser | undefined) ?? null;
}

export function isAdminSession(session: SessionResult) {
  return sessionUser(session)?.role === "admin";
}
