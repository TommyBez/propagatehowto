import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { METHOD_TOOL_DATE } from "@/lib/propagation-method";
import { absoluteUrl, isPreviewDeployment, urlMap } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPreviewDeployment() && process.env.VERCEL_ENV === "preview") {
    return [];
  }

  const staticRoutes = [
    "",
    urlMap.hub.path,
    "/about",
    "/privacy",
    "/affiliate",
    urlMap.tools.dli,
    urlMap.tools.water,
    urlMap.tools.method,
  ].map((path) => ({
    url: absoluteUrl(path || "/"),
    lastModified:
      path === urlMap.tools.method
        ? new Date(METHOD_TOOL_DATE)
        : path === urlMap.tools.water
          ? new Date("2026-09-13")
          : path === urlMap.tools.dli || path === urlMap.hub.path
            ? new Date("2026-09-11")
            : new Date("2026-08-26"),
    changeFrequency: "weekly" as const,
    priority: path === "" || path === urlMap.hub.path ? 1 : 0.6,
  }));

  const posts = getAllPosts().map((post) => ({
    url: absoluteUrl(`/${post.slug}`),
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // Allowlisted indexable URLs only — no ?cluster= filters, no forbidden legacy slugs.
  return [...staticRoutes, ...posts].slice(0, 200);
}

export const runtime = "nodejs";
