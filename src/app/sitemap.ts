import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/guides", "/about", "/privacy", "/affiliate"].map((path) => ({
    url: absoluteUrl(path || "/"),
    lastModified: new Date("2026-08-26"),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const posts = getAllPosts().map((post) => ({
    url: absoluteUrl(`/guides/${post.slug}`),
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...posts];
}

export const runtime = "nodejs";

// ensure siteConfig is available for future extension
void siteConfig;
