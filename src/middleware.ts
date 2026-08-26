import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { xRobotsTagForHost } from "@/lib/site";

/**
 * Always set X-Robots-Tag on Vercel preview / *.vercel.app / non-canonical hosts.
 * HTML <meta name="robots"> is handled in generateMetadata via robotsForEnvironment().
 */
export function middleware(request: NextRequest) {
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
     * All app routes + assets that could be fetched as documents.
     * Skip Next internals and common static file extensions.
     */
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
