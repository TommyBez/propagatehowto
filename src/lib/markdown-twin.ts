import type { Post } from "@/lib/posts";
import { absoluteUrl } from "@/lib/site";

/** Public path of the Markdown twin for an HTML content slug. */
export function markdownTwinPath(slug: string) {
  return `/${slug}.md`;
}

/** Absolute www URL of the Markdown twin. */
export function markdownTwinUrl(slug: string) {
  return absoluteUrl(markdownTwinPath(slug));
}

function decodeEntities(text: string) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function collapseInline(text: string) {
  return text.replace(/[ \t]*\n[ \t]*/g, " ").replace(/[ \t]{2,}/g, " ").trim();
}

function stripTags(text: string) {
  return text.replace(/<\/?[A-Za-z][^>]*>/g, "");
}

function attr(attrs: string, name: string) {
  const match = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(attrs);
  return match?.[1] ?? match?.[2] ?? "";
}

export function absolutizeHref(href: string) {
  const trimmed = href.trim();
  if (!trimmed) return trimmed;
  if (
    /^(https?:|mailto:|tel:)/i.test(trimmed) ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  const [path, hash] = trimmed.split("#");
  const absolute = path.startsWith("/") ? absoluteUrl(path) : absoluteUrl(`/${path}`);
  return hash ? `${absolute}#${hash}` : absolute;
}

function htmlInnerToMarkdown(html: string) {
  const withLinks = html.replace(/<a\s+([^>]*)>([\s\S]*?)<\/a>/gi, (_, attrs, text) => {
    const href = absolutizeHref(attr(attrs, "href"));
    return `[${collapseInline(decodeEntities(stripTags(text)))}](${href})`;
  });
  const withBreaks = withLinks.replace(/<br\s*\/?>/gi, "\n");
  return withBreaks
    .split(/<\/p>/i)
    .map((chunk) => chunk.replace(/<p\b[^>]*>/gi, ""))
    .map((chunk) => collapseInline(decodeEntities(stripTags(chunk))))
    .filter(Boolean)
    .join("\n\n");
}

function toBlockquote(title: string, body: string) {
  const lines = [`**${title}**`, ...(body ? ["", ...body.split("\n")] : [])];
  return lines.map((line) => (line.length ? `> ${line}` : ">")).join("\n");
}

/**
 * Turn MDX body (markdown + known JSX) into clean Markdown.
 * Decorative wrappers are unwrapped; SourceFact/Stat become readable blocks.
 */
export function mdxBodyToMarkdown(source: string) {
  // Code fences are literal text (embed snippets), so they skip every rewrite below.
  return source
    .split(/^(```[^\n]*\n[\s\S]*?\n```)$/m)
    .map((part, index) => (index % 2 === 1 ? part : mdxProseToMarkdown(part)))
    .filter(Boolean)
    .join("\n\n");
}

function mdxProseToMarkdown(source: string) {
  let out = source;

  out = out.replace(/<SourceFact\b([^>]*)>([\s\S]*?)<\/SourceFact>/g, (_, attrs, inner) => {
    const label = decodeEntities(attr(attrs, "label")) || "Source";
    return `\n\n${toBlockquote(label, htmlInnerToMarkdown(inner))}\n\n`;
  });

  out = out.replace(/<Stat\b([^>]*)\/>/g, (_, attrs) => {
    const label = decodeEntities(attr(attrs, "label"));
    const value = decodeEntities(attr(attrs, "value"));
    return `\n- **${label}:** ${value}\n`;
  });

  out = out.replace(
    /<(Callout|Paa|StatGrid)\b[^>]*>([\s\S]*?)<\/\1>/g,
    "\n\n$2\n\n",
  );

  out = out.replace(/<img\s+([^>]*)\/?>/gi, (_, attrs) => {
    const src = absolutizeHref(attr(attrs, "src"));
    const alt = decodeEntities(attr(attrs, "alt"));
    return src ? `![${alt}](${src})` : "";
  });

  out = out.replace(/<a\s+([^>]*)>([\s\S]*?)<\/a>/gi, (_, attrs, text) => {
    const href = absolutizeHref(attr(attrs, "href"));
    return `[${collapseInline(decodeEntities(stripTags(text)))}](${href})`;
  });

  out = out.replace(/<\/p>/gi, "\n\n");
  out = out.replace(/<p\b[^>]*>/gi, "");
  out = out.replace(/<br\s*\/?>/gi, "\n");

  // Drop leftover JSX/HTML tags (keep inner text). Unknown decorative components vanish.
  out = out.replace(/<\/?[A-Z][A-Za-z0-9]*\b[^>]*\/?>/g, "");
  out = out.replace(/<\/?[a-z][^>]*>/g, "");

  out = out.replace(/(!?)\[([^\]]*)\]\(([^)]+)\)/g, (_, bang, text, href) => {
    return `${bang}[${text}](${absolutizeHref(href)})`;
  });

  return out.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Full twin: H1, description, updated date, then the page body. */
export function renderMarkdownTwin(post: Post) {
  const title = post.h1 ?? post.title;
  const updated = post.updated ?? post.date;
  const body = mdxBodyToMarkdown(post.content);
  return [`# ${title}`, "", post.description, "", `Updated: ${updated}`, "", body, ""].join("\n");
}
