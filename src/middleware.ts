import { NextResponse, type NextRequest } from "next/server";

const CANONICAL_ORIGIN = "https://pareto2080.com";
const REDIRECTED_HOSTS = new Set(["www.pareto2080.com"]);

/**
 * One canonical host. Behind Azure App Service the original host arrives in X-Forwarded-Host
 * (the Host header is not reliable there), so check that first.
 */
export function middleware(request: NextRequest) {
  const raw = request.headers.get("x-forwarded-host") ?? request.headers.get("x-original-host") ?? request.headers.get("host") ?? "";
  const host = (raw.split(",")[0] ?? "").trim().toLowerCase().replace(/:\d+$/, "");

  if (REDIRECTED_HOSTS.has(host)) {
    return NextResponse.redirect(new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, CANONICAL_ORIGIN), 308);
  }
  return NextResponse.next();
}

export const config = { matcher: "/((?!_next/static|_next/image|brand/|favicon.ico).*)" };
