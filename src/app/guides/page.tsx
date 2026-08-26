import type { Metadata } from "next";
import Link from "next/link";
import { GuideRow } from "@/components/GuideRow";
import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, clusters, robotsForEnvironment } from "@/lib/site";

type SearchParams = Promise<{ cluster?: string; category?: string }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const params = await searchParams;
  const filter = params.cluster || params.category;
  const hub = clusters.find((c) => c.slug === filter);

  // Filter query URLs are not indexable — canonical to the real hub or /guides.
  if (filter) {
    const canonical = hub ? absoluteUrl(`/guides/${hub.slug}`) : absoluteUrl("/guides");
    return {
      title: hub ? `${hub.label} guides` : "Guides",
      description: hub?.description ?? "Browse indoor houseplant propagation guides.",
      alternates: { canonical },
      robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
    };
  }

  return {
    title: "Guides",
    description:
      "Browse indoor houseplant propagation guides by cluster: water, soil, leaves, division, air layering, and species.",
    alternates: { canonical: absoluteUrl("/guides") },
    robots: robotsForEnvironment(),
    openGraph: {
      title: "Propagation guides",
      description:
        "Browse indoor houseplant propagation guides by cluster: water, soil, leaves, division, air layering, and species.",
      url: absoluteUrl("/guides"),
      type: "website",
    },
  };
}

export default async function GuidesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filter = params.cluster || params.category;
  const active = clusters.find((c) => c.slug === filter)?.slug;
  const posts = getAllPosts().filter((post) => (active ? post.cluster === active : true));
  const activeCluster = clusters.find((c) => c.slug === active);

  return (
    <>
      <header className="page-hero">
        <div className="shell">
          <h1>Guides</h1>
          <p>
            Hub pages list every spoke in a method cluster. Prefer the cluster hubs below for
            indexable browsing—query filters on this URL are noindex and canonicalize to the hub.
          </p>
        </div>
      </header>
      <div className="shell" style={{ padding: "2rem 0 4rem" }}>
        <div className="cluster-rail" role="navigation" aria-label="Cluster hubs">
          <Link href="/guides" data-active={!active ? "true" : "false"}>
            <span className="cluster-rail__label">All</span>
            <span className="cluster-rail__title">Every guide</span>
          </Link>
          {clusters.map((cluster) => (
            <Link
              key={cluster.slug}
              href={`/guides/${cluster.slug}`}
              data-active={active === cluster.slug ? "true" : "false"}
            >
              <span className="cluster-rail__label">Hub</span>
              <span className="cluster-rail__title">{cluster.label}</span>
            </Link>
          ))}
        </div>
        {activeCluster ? (
          <p className="filter-note">
            Filtered view of <strong>{activeCluster.label}</strong> (noindex). Prefer the indexable
            hub: <Link href={`/guides/${activeCluster.slug}`}>{activeCluster.label} guides</Link>.
          </p>
        ) : null}
        <div className="guide-list">
          {posts.map((post) => (
            <GuideRow key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </>
  );
}
