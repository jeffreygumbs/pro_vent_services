import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth/server";

export const runtime = "nodejs";

function baseURL() {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_URL must be configured for the management portal");
  }
  return "http://localhost:4202";
}

const handler = (request: Request) => getAuth(baseURL()).handler(request);

export const { GET, POST, PATCH, PUT, DELETE } = toNextJsHandler(handler);
