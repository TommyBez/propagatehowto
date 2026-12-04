import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Mdx } from "@/components/Mdx";
import { RelatedGuides } from "@/components/RelatedGuides";
import { TableOfContents } from "@/components/TableOfContents";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd, imageObjectJsonLd } from "@/lib/jsonld";
import {
  extractFaqs,
  extractHeadings,
  getPostBySlug,
  getPostSlugs,
  getRelatedPosts,
  getRelatedTools,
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
    // Writer SEO titles use " | Propagate How-To"; absolute avoids the layout " · " template.
    // seoTitle (optional) changes only <title> + og/twitter title; H1, breadcrumb, headline, RSS and anchors keep title.
    const seoTitle = post.seoTitle ?? post.title;
    const documentTitle = post.h1
      ? { absolute: `${seoTitle} | ${siteConfig.name}` }
      : seoTitle;
    const socialTitle = post.h1 ? `${seoTitle} | ${siteConfig.name}` : seoTitle;
    return {
      title: documentTitle,
      description: post.description,
      keywords: post.keywords,
      authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
      alternates: { canonical: url },
      openGraph: {
        type: "article",
        title: socialTitle,
        description: post.description,
        url,
        siteName: siteConfig.name,
        publishedTime: post.date,
        modifiedTime: post.updated ?? post.date,
        locale: siteConfig.locale,
      },
      twitter: {
        card: "summary_large_image",
        title: socialTitle,
        description: post.description,
      },
      robots: await robotsForEnvironment(),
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
  const relatedTools = getRelatedTools(post);
  const faqs = extractFaqs(post.content);
  const faqLd = faqPageJsonLd(faqs);

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      {faqLd ? <JsonLd data={faqLd} /> : null}
      <JsonLd data={imageObjectJsonLd(absoluteUrl(post.ogImage), post.imageAlt)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: urlMap.hub.label, path: urlMap.hub.path },
          { name: post.title, path: `/${post.slug}` },
        ])}
      />
      <header className="article-header">
        <div className="shell">
          <div className="article-header__meta">
            <Link href={urlMap.hub.path}>{urlMap.hub.label}</Link>
            <span className="byline">By {siteConfig.author.name}</span>
            <time dateTime={post.date}>Published {formatDate(post.date)}</time>
            <time dateTime={post.updated ?? post.date}>
              Updated {formatDate(post.updated ?? post.date)}
            </time>
            <span>{post.readingMinutes} min read</span>
          </div>
          <h1>{post.h1 ?? post.title}</h1>
          {post.leadFigure ? (
            <figure
              className="guide-lead-figure"
              style={
                {
                  "--lead-figure-ratio": post.leadFigure.width / post.leadFigure.height,
                } as CSSProperties
              }
            >
              <Image
                src={post.leadFigure.src}
                alt={post.leadFigure.alt}
                width={post.leadFigure.width}
                height={post.leadFigure.height}
                className="guide-lead-figure__img"
                sizes="(max-width: 800px) 100vw, 720px"
                preload
              />
              <figcaption className="guide-lead-figure__caption">
                {post.leadFigure.caption}
              </figcaption>
            </figure>
          ) : null}
          <div className="tldr" id="answer">
            <p className="tldr__label">Quick answer</p>
            <p>{post.tldr}</p>
          </div>
          <figure className="guide-hero-figure">
            <Image
              src={post.image}
              alt={post.imageAlt}
              width={1600}
              height={1000}
              className="guide-hero-figure__img"
              sizes="(max-width: 800px) 100vw, 720px"
              // A lead figure takes the first screen and the preload; the hero then sits below the fold.
              priority={!post.leadFigure}
            />
          </figure>
        </div>
      </header>
      <div className="shell article-layout">
        <article className="article-body">
          <Mdx source={post.content} />
          <RelatedGuides
            hub={{ href: urlMap.hub.path, label: urlMap.hub.label }}
            posts={related}
            tools={relatedTools}
            avocadoOnlyHub={post.section === "seed"}
          />
        </article>
        <TableOfContents headings={headings} />
      </div>
    </>
  );
}
