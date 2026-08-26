import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { urlMap, xRobotsTagForHost } from "@/lib/site";

/**
 * 1) Strip legacy ?cluster= filters — never leave them as indexable URLs.
 *    /guides?cluster=*, /plant-propagation?cluster=*, and any leftover ?cluster=
 *    308 → clean /plant-propagation (no query).
 * 2) X-Robots-Tag on Vercel preview / *.vercel.app / non-canonical hosts.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl;

  if (url.searchParams.has("cluster")) {
    const clean = url.clone();
    clean.pathname = urlMap.hub.path;
    clean.search = "";
    clean.hash = "";
    return NextResponse.redirect(clean, 308);
  }

  const response = NextResponse.next();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const tag = xRobotsTagForHost(host);
  if (tag) {
    response.headers.set("X-Robots-Tag", tag);
  }
  return response;
}

export const config = {
  matcher: [
    /*
     * All app routes. Skip Next internals and common static file extensions.
     */
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
