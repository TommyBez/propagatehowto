import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { urlMap, xRobotsTagForHost } from "@/lib/site";

/**
 * 1) Strip legacy ?cluster= filters — never leave them as indexable URLs.
 *    /guides?cluster=*, /plant-propagation?cluster=*, and any leftover ?cluster=
 *    308 → clean /plant-propagation (no query).
 * 2) Exact /guides → hub here (not next.config) so ?cluster= is not preserved.
 * 3) Direct /md/<slug> → 404 (twins only via /<slug>.md).
 * 4) X-Robots-Tag on Vercel preview / *.vercel.app / non-canonical hosts.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const { pathname } = url;

  // Markdown twins are served only via /<slug>.md (beforeFiles rewrite runs
  // after this proxy). The internal /md/<slug> route must not be reachable
  // directly: 404 + noindex (SEO Counsel, 3–6 Nov 2026).
  if (pathname === "/md" || pathname.startsWith("/md/")) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  if (url.searchParams.has("cluster") || pathname === "/guides") {
    const clean = url.clone();
    clean.pathname = urlMap.hub.path;
    clean.search = "";
    clean.hash = "";
    // Avoid no-op redirect loops on already-clean hub.
    if (pathname !== urlMap.hub.path || url.search !== "") {
      return NextResponse.redirect(clean, 308);
    }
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
