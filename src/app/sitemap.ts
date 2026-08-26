import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, clusters, isPreviewDeployment } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Preview deployments should not advertise indexable URLs.
  if (isPreviewDeployment() && process.env.VERCEL_ENV === "preview") {
    return [];
  }

  const staticRoutes = ["", "/guides", "/about", "/privacy", "/affiliate"].map((path) => ({
    url: absoluteUrl(path || "/"),
    lastModified: new Date("2026-08-26"),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const hubs = clusters.map((cluster) => ({
    url: absoluteUrl(`/guides/${cluster.slug}`),
    lastModified: new Date("2026-08-26"),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const posts = getAllPosts().map((post) => ({
    url: absoluteUrl(`/guides/${post.slug}`),
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // Only 200-indexable URLs; never include ?cluster= filter URLs.
  return [...staticRoutes, ...hubs, ...posts].slice(0, 200);
}

export const runtime = "nodejs";
