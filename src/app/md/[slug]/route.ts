import { renderMarkdownTwin } from "@/lib/markdown-twin";
import { getPostBySlug, getPostSlugs } from "@/lib/posts";
import { absoluteUrl, isAllowedContentSlug } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

const twinHeaders = {
  "Content-Type": "text/plain; charset=utf-8",
  // Twins must never enter Google's index (SEO Counsel, 2 Nov 2026).
  "X-Robots-Tag": "noindex",
} as const;

function twinNotFound() {
  return new Response("Not Found", {
    status: 404,
    headers: twinHeaders,
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!isAllowedContentSlug(slug)) {
    return twinNotFound();
  }

  let post;
  try {
    post = getPostBySlug(slug);
  } catch {
    return twinNotFound();
  }

  const markdown = renderMarkdownTwin(post);
  const canonical = absoluteUrl(`/${post.slug}`);

  return new Response(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
      Link: `<${canonical}>; rel="canonical"`,
      // Same default Next.js uses for prerendered HTML pages.
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
