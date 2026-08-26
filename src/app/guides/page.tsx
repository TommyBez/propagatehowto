import type { Metadata } from "next";
import Link from "next/link";
import { GuideRow } from "@/components/GuideRow";
import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, clusters } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guides",
  description:
    "Browse indoor houseplant propagation guides by cluster: water, soil, leaves, division, air layering, and species.",
  alternates: { canonical: absoluteUrl("/guides") },
  openGraph: {
    title: "Propagation guides",
    description:
      "Browse indoor houseplant propagation guides by cluster: water, soil, leaves, division, air layering, and species.",
    url: absoluteUrl("/guides"),
    type: "website",
  },
};

type SearchParams = Promise<{ cluster?: string }>;

export default async function GuidesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const clusterParam = params.cluster;
  const active = clusters.find((c) => c.slug === clusterParam)?.slug;
  const posts = getAllPosts().filter((post) => (active ? post.cluster === active : true));
  const activeCluster = clusters.find((c) => c.slug === active);

  return (
    <>
      <header className="page-hero">
        <div className="shell">
          <h1>Guides</h1>
          <p>
            Filter by method or species cluster. Every article includes concrete numbers—node
            counts, water-change days, root length before potting, pot inches, mix ratios, and
            typical USD costs.
          </p>
        </div>
      </header>
      <div className="shell" style={{ padding: "2rem 0 4rem" }}>
        <div className="cluster-rail" role="navigation" aria-label="Filter by cluster">
          <Link href="/guides" data-active={!active ? "true" : "false"}>
            <span className="cluster-rail__label">All</span>
            <span className="cluster-rail__title">Every guide</span>
          </Link>
          {clusters.map((cluster) => (
            <Link
              key={cluster.slug}
              href={`/guides?cluster=${cluster.slug}`}
              data-active={active === cluster.slug ? "true" : "false"}
            >
              <span className="cluster-rail__label">Cluster</span>
              <span className="cluster-rail__title">{cluster.label}</span>
            </Link>
          ))}
        </div>
        {activeCluster ? (
          <p className="filter-note">
            Showing <strong>{activeCluster.label}</strong>: {activeCluster.description}.{" "}
            <Link href="/guides">Clear filter</Link>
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
