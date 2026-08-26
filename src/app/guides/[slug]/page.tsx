import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Mdx } from "@/components/Mdx";
import { RelatedGuides } from "@/components/RelatedGuides";
import { TableOfContents } from "@/components/TableOfContents";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import {
  extractHeadings,
  getPostBySlug,
  getPostSlugs,
  getRelatedPosts,
} from "@/lib/posts";
import { absoluteUrl, clusters, siteConfig } from "@/lib/site";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = getPostBySlug(slug);
    const url = absoluteUrl(`/guides/${post.slug}`);
    return {
      title: post.title,
      description: post.description,
      keywords: post.keywords,
      alternates: { canonical: url },
      openGraph: {
        type: "article",
        title: post.title,
        description: post.description,
        url,
        siteName: siteConfig.name,
        publishedTime: post.date,
        modifiedTime: post.updated ?? post.date,
        locale: siteConfig.locale,
        images: [{ url: absoluteUrl("/og.png"), width: 1200, height: 630, alt: post.title }],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.description,
        images: [absoluteUrl("/og.png")],
      },
      robots: {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true },
      },
    };
  } catch {
    return { title: "Guide not found" };
  }
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(iso));
}

export default async function GuidePage({ params }: { params: Params }) {
  const { slug } = await params;
  let post;
  try {
    post = getPostBySlug(slug);
  } catch {
    notFound();
  }

  const cluster = clusters.find((c) => c.slug === post.cluster);
  const headings = extractHeadings(post.content);
  const related = getRelatedPosts(post);
  const url = absoluteUrl(`/guides/${post.slug}`);

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: post.title, path: `/guides/${post.slug}` },
        ])}
      />
      <header className="article-header">
        <div className="shell">
          <div className="article-header__meta">
            <a href={`/guides?cluster=${post.cluster}`}>{cluster?.label ?? post.cluster}</a>
            <time dateTime={post.date}>Published {formatDate(post.date)}</time>
            {post.updated ? (
              <time dateTime={post.updated}>Updated {formatDate(post.updated)}</time>
            ) : null}
            <span>{post.readingMinutes} min read</span>
            <a href={url}>Canonical</a>
          </div>
          <h1>{post.title}</h1>
          <p className="article-header__desc">{post.description}</p>
        </div>
      </header>
      <div className="shell article-layout">
        <article className="article-body">
          <Mdx source={post.content} />
          <RelatedGuides posts={related} />
        </article>
        <TableOfContents headings={headings} />
      </div>
    </>
  );
}
