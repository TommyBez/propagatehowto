import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideRow } from "@/components/GuideRow";
import { JsonLd } from "@/components/JsonLd";
import { Mdx } from "@/components/Mdx";
import { RelatedGuides } from "@/components/RelatedGuides";
import { TableOfContents } from "@/components/TableOfContents";
import { articleJsonLd, breadcrumbJsonLd, imageObjectJsonLd } from "@/lib/jsonld";
import {
  extractHeadings,
  getPostBySlug,
  getPostSlugs,
  getPostsByCluster,
  getSiblingPosts,
} from "@/lib/posts";
import {
  absoluteUrl,
  clusters,
  robotsForEnvironment,
  siteConfig,
  type ClusterSlug,
} from "@/lib/site";

type Params = Promise<{ slug: string }>;

function getCluster(slug: string) {
  return clusters.find((c) => c.slug === slug);
}

export function generateStaticParams() {
  const postParams = getPostSlugs().map((slug) => ({ slug }));
  const clusterParams = clusters.map((c) => ({ slug: c.slug }));
  return [...clusterParams, ...postParams];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const cluster = getCluster(slug);
  if (cluster) {
    const url = absoluteUrl(`/guides/${cluster.slug}`);
    return {
      title: `${cluster.label} propagation guides`,
      description: cluster.description,
      alternates: { canonical: url },
      robots: robotsForEnvironment(),
      openGraph: {
        title: `${cluster.label} propagation guides`,
        description: cluster.description,
        url,
        type: "website",
      },
    };
  }

  try {
    const post = getPostBySlug(slug);
    const url = absoluteUrl(`/guides/${post.slug}`);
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
    return { title: "Guide not found" };
  }
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(`${iso}T12:00:00Z`));
}

function ClusterHub({ slug }: { slug: ClusterSlug }) {
  const cluster = getCluster(slug)!;
  const posts = getPostsByCluster(cluster.slug);
  const howTos = posts.filter((p) => p.kind === "how-to");
  const comparisons = posts.filter((p) => p.kind === "comparison");
  const troubleshooting = posts.filter((p) => p.kind === "troubleshooting");

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: cluster.label, path: `/guides/${cluster.slug}` },
        ])}
      />
      <header className="page-hero">
        <div className="shell">
          <h1>{cluster.label} propagation guides</h1>
          <p>{cluster.description} This hub lists every spoke in the cluster—one topic per URL.</p>
        </div>
      </header>
      <div className="shell" style={{ padding: "2rem 0 4rem" }}>
        <p className="filter-note">
          <Link href="/guides">All guides</Link>
          {clusters
            .filter((c) => c.slug !== cluster.slug)
            .map((c) => (
              <span key={c.slug}>
                {" · "}
                <Link href={`/guides/${c.slug}`}>{c.label}</Link>
              </span>
            ))}
        </p>

        <h2 className="hub-section-title">How-to guides</h2>
        <div className="guide-list">
          {howTos.length ? (
            howTos.map((post) => <GuideRow key={post.slug} post={post} />)
          ) : (
            <p className="filter-note">No how-to spokes in this cluster yet.</p>
          )}
        </div>

        {comparisons.length ? (
          <>
            <h2 className="hub-section-title">Comparison</h2>
            <div className="guide-list">
              {comparisons.map((post) => (
                <GuideRow key={post.slug} post={post} />
              ))}
            </div>
          </>
        ) : null}

        {troubleshooting.length ? (
          <>
            <h2 className="hub-section-title">Troubleshooting</h2>
            <div className="guide-list">
              {troubleshooting.map((post) => (
                <GuideRow key={post.slug} post={post} />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </>
  );
}

export default async function GuideOrHubPage({ params }: { params: Params }) {
  const { slug } = await params;
  const cluster = getCluster(slug);
  if (cluster) return <ClusterHub slug={cluster.slug} />;

  let post;
  try {
    post = getPostBySlug(slug);
  } catch {
    notFound();
  }

  const postCluster = clusters.find((c) => c.slug === post.cluster);
  const headings = [
    { id: "answer", text: "Quick answer", level: 2 },
    ...extractHeadings(post.content),
  ];
  const siblings = getSiblingPosts(post, 2);
  const hubPath = `/guides/${post.cluster}`;

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      <JsonLd data={imageObjectJsonLd(absoluteUrl("/og.png"), post.title)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: postCluster?.label ?? post.cluster, path: hubPath },
          { name: post.title, path: `/guides/${post.slug}` },
        ])}
      />
      <header className="article-header">
        <div className="shell">
          <div className="article-header__meta">
            <Link href={hubPath}>{postCluster?.label ?? post.cluster} hub</Link>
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
            hub={{ href: hubPath, label: `${postCluster?.label ?? post.cluster} guides` }}
            posts={siblings}
          />
        </article>
        <TableOfContents headings={headings} />
      </div>
    </>
  );
}
