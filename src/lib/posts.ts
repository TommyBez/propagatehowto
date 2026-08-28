import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { isAllowedContentSlug, type PostSection } from "@/lib/site";

export type PostFrontmatter = {
  title: string;
  description: string;
  tldr: string;
  slug: string;
  date: string;
  updated?: string;
  section: PostSection;
  keywords: string[];
  /** Method paths this species uses, or species examples for a method page. */
  related: string[];
  plant?: string;
  /** Local path under /public, e.g. /images/how-to-propagate-pothos.jpg */
  image: string;
  imageAlt: string;
  /** 1200×630 Open Graph crop */
  ogImage: string;
};

export type Post = PostFrontmatter & {
  content: string;
  readingMinutes: number;
  readingTimeText: string;
};

const postsDirectory = path.join(process.cwd(), "content/posts");

function assertSection(value: string): PostSection {
  if (value === "species" || value === "method" || value === "seed") return value;
  throw new Error(`Unknown section "${value}"`);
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
    .map((file) => file.replace(/\.mdx$/, ""))
    .filter((slug) => isAllowedContentSlug(slug));
}

export function getPostBySlug(slug: string): Post {
  if (!isAllowedContentSlug(slug)) {
    throw new Error(`Slug not on Search Counsel allowlist: ${slug}`);
  }
  const fullPath = path.join(postsDirectory, `${slug}.mdx`);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const stats = readingTime(content);
  const related = Array.isArray(data.related) ? data.related.map(String) : [];

  return {
    title: String(data.title),
    description: String(data.description),
    tldr: String(data.tldr ?? data.description),
    slug: String(data.slug ?? slug),
    date: toIsoDate(data.date),
    updated: data.updated ? toIsoDate(data.updated) : undefined,
    section: assertSection(String(data.section)),
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
    related,
    plant: data.plant ? String(data.plant) : undefined,
    image: String(data.image),
    imageAlt: String(data.imageAlt),
    ogImage: String(data.ogImage ?? data.image),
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

export function getSpeciesPosts(): Post[] {
  return getAllPosts().filter((p) => p.section === "species" || p.section === "seed");
}

export function getMethodPosts(): Post[] {
  return getAllPosts().filter((p) => p.section === "method");
}

export function getRelatedPosts(post: Post): Post[] {
  const bySlug = new Map(getAllPosts().map((p) => [p.slug, p]));
  const picked: Post[] = [];
  for (const slug of post.related) {
    const match = bySlug.get(slug);
    if (match && match.slug !== post.slug) picked.push(match);
  }
  return picked;
}

export function extractHeadings(markdown: string): { id: string; text: string; level: number }[] {
  const headings: { id: string; text: string; level: number }[] = [];
  for (const line of markdown.split("\n")) {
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

/** Strip markdown links/emphasis for FAQPage plain-text answers. */
function plainTextFromMarkdown(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parse "## People Also Ask" (or "## People also ask") H3 questions and
 * following paragraph answers from guide MDX.
 */
export function extractFaqs(markdown: string): { question: string; answer: string }[] {
  const lines = markdown.split("\n");
  const start = lines.findIndex((line) => /^##\s+People Also Ask\s*$/i.test(line.trim()));
  if (start < 0) return [];

  const faqs: { question: string; answer: string }[] = [];
  let question: string | null = null;
  const answerParts: string[] = [];

  const flush = () => {
    if (!question) return;
    const answer = plainTextFromMarkdown(answerParts.join(" "));
    if (answer) faqs.push({ question, answer });
    question = null;
    answerParts.length = 0;
  };

  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (/^##\s+/.test(trimmed)) break;
    const h3 = /^###\s+(.+)$/.exec(trimmed);
    if (h3) {
      flush();
      question = plainTextFromMarkdown(h3[1]);
      continue;
    }
    if (!question) continue;
    if (!trimmed || trimmed.startsWith("<")) continue;
    answerParts.push(trimmed);
  }
  flush();
  return faqs;
}
