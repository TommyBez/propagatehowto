import type { Metadata } from "next";
import Link from "next/link";
import { GuideRow } from "@/components/GuideRow";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getMethodPosts, getSpeciesPosts } from "@/lib/posts";
import { absoluteUrl, robotsForEnvironment, siteConfig, urlMap } from "@/lib/site";

export const metadata: Metadata = {
  title: urlMap.hub.title,
  description: urlMap.hub.description,
  alternates: { canonical: absoluteUrl(urlMap.hub.path) },
  robots: robotsForEnvironment(),
  openGraph: {
    title: urlMap.hub.title,
    description: urlMap.hub.description,
    url: absoluteUrl(urlMap.hub.path),
    type: "website",
  },
};

export default function PlantPropagationHubPage() {
  const species = getSpeciesPosts();
  const methods = getMethodPosts();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Plant propagation", path: urlMap.hub.path },
        ])}
      />
      <header className="page-hero">
        <div className="shell">
          <h1>Plant propagation</h1>
          <div className="tldr" id="answer">
            <p className="tldr__label">Quick answer</p>
            <p>
              Plant propagation multiplies indoor plants from cuttings, seeds, pups, leaves, or air
              layers. Start with a method page for water jars or air layering, then open a species
              guide for pothos, snake plant, monstera, and other common houseplants. This hub is the
              primary plant-propagation page—not a second generic “how to propagate plants” URL.
            </p>
          </div>
          <p className="filter-note" style={{ marginTop: "1rem" }}>
            By {siteConfig.author.name}
          </p>
        </div>
      </header>
      <div className="shell" style={{ padding: "2rem 0 4rem" }}>
        <h2 className="hub-section-title">Methods</h2>
        <div className="guide-list">
          {methods.map((post) => (
            <GuideRow key={post.slug} post={post} />
          ))}
        </div>

        <h2 className="hub-section-title">Species</h2>
        <div className="guide-list">
          {species.map((post) => (
            <GuideRow key={post.slug} post={post} />
          ))}
        </div>

        <p className="filter-note" style={{ marginTop: "2rem" }}>
          Looking for kitchen-scrap avocado pits? That lives at{" "}
          <Link href="/how-to-propagate-avocado-seed">How to Propagate an Avocado Seed</Link> and
          links only back here.
        </p>
      </div>
    </>
  );
}
