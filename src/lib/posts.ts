import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import type { ClusterSlug } from "@/lib/site";

export type PostFrontmatter = {
  title: string;
  description: string;
  slug: string;
  date: string;
  updated?: string;
  cluster: ClusterSlug;
  keywords: string[];
  related?: string[];
  plant?: string;
};

export type Post = PostFrontmatter & {
  content: string;
  readingMinutes: number;
  readingTimeText: string;
};

const postsDirectory = path.join(process.cwd(), "content/posts");

function assertCluster(value: string): ClusterSlug {
  const allowed = ["water", "soil", "leaves", "division", "air-layering", "species"] as const;
  if ((allowed as readonly string[]).includes(value)) {
    return value as ClusterSlug;
  }
  throw new Error(`Unknown cluster "${value}"`);
}

function toIsoDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.valueOf())) {
    return value.toISOString().slice(0, 10);
  }
  const raw = String(value ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.valueOf())) return parsed.toISOString().slice(0, 10);
  throw new Error(`Invalid date: ${String(value)}`);
}

export function getPostSlugs(): string[] {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs
    .readdirSync(postsDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

export function getPostBySlug(slug: string): Post {
  const fullPath = path.join(postsDirectory, `${slug}.mdx`);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const stats = readingTime(content);

  return {
    title: String(data.title),
    description: String(data.description),
    slug: String(data.slug ?? slug),
    date: toIsoDate(data.date),
    updated: data.updated ? toIsoDate(data.updated) : undefined,
    cluster: assertCluster(String(data.cluster)),
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
    related: Array.isArray(data.related) ? data.related.map(String) : [],
    plant: data.plant ? String(data.plant) : undefined,
    content,
    readingMinutes: Math.max(1, Math.ceil(stats.minutes)),
    readingTimeText: stats.text,
  };
}

export function getAllPosts(): Post[] {
  return getPostSlugs()
    .map((slug) => getPostBySlug(slug))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostsByCluster(cluster: ClusterSlug): Post[] {
  return getAllPosts().filter((post) => post.cluster === cluster);
}

export function getRelatedPosts(post: Post, limit = 4): Post[] {
  const bySlug = new Map(getAllPosts().map((p) => [p.slug, p]));
  const picked: Post[] = [];

  for (const slug of post.related ?? []) {
    const match = bySlug.get(slug);
    if (match && match.slug !== post.slug) picked.push(match);
  }

  if (picked.length < limit) {
    for (const candidate of getAllPosts()) {
      if (candidate.slug === post.slug) continue;
      if (picked.some((p) => p.slug === candidate.slug)) continue;
      if (candidate.cluster === post.cluster || candidate.plant === post.plant) {
        picked.push(candidate);
      }
      if (picked.length >= limit) break;
    }
  }

  if (picked.length < limit) {
    for (const candidate of getAllPosts()) {
      if (candidate.slug === post.slug) continue;
      if (picked.some((p) => p.slug === candidate.slug)) continue;
      picked.push(candidate);
      if (picked.length >= limit) break;
    }
  }

  return picked.slice(0, limit);
}

export function extractHeadings(markdown: string): { id: string; text: string; level: number }[] {
  const headings: { id: string; text: string; level: number }[] = [];
  const lines = markdown.split("\n");
  for (const line of lines) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const level = match[1].length;
    const text = match[2].replace(/[#*_`]/g, "").trim();
    const id = text
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    headings.push({ id, text, level });
  }
  return headings;
}
