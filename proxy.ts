import { NextRequest, NextResponse } from "next/server";

const productionHosts = new Set(["proventservices.ca", "www.proventservices.ca"]);
const localHosts = new Set(["localhost", "127.0.0.1"]);

export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase();

  if (host && !productionHosts.has(host) && !localHosts.has(host)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
