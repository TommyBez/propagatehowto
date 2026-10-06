import { renderMarkdownTwin } from "@/lib/markdown-twin";
import { getPostBySlug, getPostSlugs } from "@/lib/posts";
import { absoluteUrl, isAllowedContentSlug } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!isAllowedContentSlug(slug)) {
    return new Response("Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  let post;
  try {
    post = getPostBySlug(slug);
  } catch {
    return new Response("Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const markdown = renderMarkdownTwin(post);
  const canonical = absoluteUrl(`/${post.slug}`);

  return new Response(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${canonical}>; rel="canonical"`,
      // Same default Next.js uses for prerendered HTML pages.
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
