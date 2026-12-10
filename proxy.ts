import { NextRequest, NextResponse } from "next/server";

const productionHosts = new Set(["proventservices.ca", "www.proventservices.ca"]);
const localHosts = new Set(["localhost", "127.0.0.1"]);
function contentSecurityPolicy() {
  const devOnly = process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'";
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'unsafe-inline'${devOnly} https://challenges.cloudflare.com https://maps.googleapis.com https://maps.gstatic.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://maps.googleapis.com https://maps.gstatic.com https://*.googleapis.com https://*.googleusercontent.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://challenges.cloudflare.com https://maps.googleapis.com https://maps.gstatic.com https://*.googleapis.com https://vitals.vercel-insights.com",
    "frame-src https://challenges.cloudflare.com https://www.google.com https://maps.google.com",
    "worker-src 'self' blob:",
  ].join("; ");
}


export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase();

  if (host && !productionHosts.has(host) && !localHosts.has(host)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Content-Security-Policy", contentSecurityPolicy());

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
