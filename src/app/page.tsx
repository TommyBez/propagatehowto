import Link from "next/link";
import type { Metadata } from "next";
import { GuideRow } from "@/components/GuideRow";
import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, clusters, robotsForEnvironment, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `${siteConfig.name} — Indoor plant propagation guides`,
  description: siteConfig.description,
  alternates: { canonical: siteConfig.url },
  robots: robotsForEnvironment(),
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    type: "website",
  },
};

export default function HomePage() {
  const posts = getAllPosts();
  const featured = posts.slice(0, 6);

  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div>
            <h1 className="hero-brand">Propagate How-To</h1>
            <p className="hero-lead">Indoor cuttings with numbers you can follow at the sink.</p>
            <p className="hero-support">
              Water jars, soil plugs, leaf cuttings, pups, division, and air layering—written like a
              greenhouse log, not a mood board. One URL per plant. No patented cultivars, no outdoor
              landscaping.
            </p>
            <div className="hero-actions">
              <Link href="/guides" className="btn btn--primary">
                Browse all guides
              </Link>
              <Link href="/guides/water" className="btn btn--ghost">
                Start with water cuttings
              </Link>
            </div>
          </div>
          <aside className="hero-panel" aria-hidden="true">
            <div className="hero-panel__vein" />
            <p className="hero-panel__caption">Field notes · Indoor only</p>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <h2>Method clusters</h2>
            <p>
              Pick how you want to multiply plants. Each cluster links species guides with shared
              timelines, pot sizes, and mix ratios.
            </p>
          </div>
          <div className="cluster-rail" role="navigation" aria-label="Topic clusters">
            {clusters.map((cluster) => (
              <Link key={cluster.slug} href={`/guides/${cluster.slug}`}>
                <span className="cluster-rail__label">Hub</span>
                <span className="cluster-rail__title">{cluster.label}</span>
              </Link>
            ))}
          </div>
          <div className="numbers-strip" aria-label="Typical DIY ranges used across guides">
            <div>
              <strong>2–4</strong>
              <span>nodes on vine cuttings</span>
            </div>
            <div>
              <strong>5–7</strong>
              <span>days between water changes</span>
            </div>
            <div>
              <strong>2–3&nbsp;in</strong>
              <span>roots before potting up</span>
            </div>
            <div>
              <strong>$8–$25</strong>
              <span>starter kit range (USD)</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <h2>Latest field guides</h2>
            <p>
              Concrete DIY numbers throughout—humidity targets, light distance, and when to move
              from water to soil. Read the full index on{" "}
              <Link href="/guides">/guides</Link>.
            </p>
          </div>
          <div className="guide-list">
            {featured.map((post) => (
              <GuideRow key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell section-head">
          <h2>What we cover—and what we skip</h2>
          <p>
            Common houseplants only: pothos, snake plant, monstera, spider plant, ZZ, fiddle leaf
            fig, philodendron, and succulents. We skip toxicity-treatment advice, foraging ID,
            ponds, and outdoor landscaping. Canonical URLs assume{" "}
            <a href={absoluteUrl("/")}>{siteConfig.url.replace("https://", "")}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
