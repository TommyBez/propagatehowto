import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Mdx } from "@/components/Mdx";
import { RelatedGuides } from "@/components/RelatedGuides";
import { TableOfContents } from "@/components/TableOfContents";
import { articleJsonLd, breadcrumbJsonLd, imageObjectJsonLd } from "@/lib/jsonld";
import {
  extractHeadings,
  getPostBySlug,
  getPostSlugs,
  getRelatedPosts,
} from "@/lib/posts";
import {
  absoluteUrl,
  isAllowedContentSlug,
  robotsForEnvironment,
  siteConfig,
  urlMap,
} from "@/lib/site";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  if (!isAllowedContentSlug(slug)) return { title: "Not found" };
  try {
    const post = getPostBySlug(slug);
    const url = absoluteUrl(`/${post.slug}`);
    return {
      title: post.title,
      description: post.description,
      keywords: post.keywords,
      authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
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
      robots: robotsForEnvironment(),
    };
  } catch {
    return { title: "Not found" };
  }
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(`${iso}T12:00:00Z`));
}

export default async function ContentPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (!isAllowedContentSlug(slug)) notFound();

  let post;
  try {
    post = getPostBySlug(slug);
  } catch {
    notFound();
  }

  const headings = [
    { id: "answer", text: "Quick answer", level: 2 },
    ...extractHeadings(post.content),
  ];
  const related = getRelatedPosts(post);
  const showHubLink = true;

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      <JsonLd data={imageObjectJsonLd(absoluteUrl("/og.png"), post.title)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Plant propagation", path: urlMap.hub.path },
          { name: post.title, path: `/${post.slug}` },
        ])}
      />
      <header className="article-header">
        <div className="shell">
          <div className="article-header__meta">
            <Link href={urlMap.hub.path}>Plant propagation hub</Link>
            <span className="byline">By {siteConfig.author.name}</span>
            <time dateTime={post.date}>Published {formatDate(post.date)}</time>
            <time dateTime={post.updated ?? post.date}>
              Updated {formatDate(post.updated ?? post.date)}
            </time>
            <span>{post.readingMinutes} min read</span>
          </div>
          <h1>{post.title}</h1>
          <div className="tldr" id="answer">
            <p className="tldr__label">Quick answer</p>
            <p>{post.tldr}</p>
          </div>
        </div>
      </header>
      <div className="shell article-layout">
        <article className="article-body">
          <Mdx source={post.content} />
          <RelatedGuides
            hub={
              showHubLink
                ? { href: urlMap.hub.path, label: "Plant propagation hub" }
                : undefined
            }
            posts={related}
            avocadoOnlyHub={post.section === "seed"}
          />
        </article>
        <TableOfContents headings={headings} />
      </div>
    </>
  );
}
