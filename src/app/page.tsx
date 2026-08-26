import Link from "next/link";
import type { Metadata } from "next";
import { GuideRow } from "@/components/GuideRow";
import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, robotsForEnvironment, siteConfig, urlMap } from "@/lib/site";

const homeHero = {
  src: "/images/home-hero.jpg",
  alt: "Two heart-shaped green cutting leaves rooting in a clear glass vase of water on a bright white surface",
} as const;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `${siteConfig.name} — Indoor plant propagation guides`,
    description: siteConfig.description,
    alternates: { canonical: siteConfig.url },
    robots: await robotsForEnvironment(),
    openGraph: {
      title: siteConfig.name,
      description: siteConfig.description,
      url: siteConfig.url,
      type: "website",
      images: [
        {
          url: absoluteUrl("/images/home-hero-og.jpg"),
          width: 1200,
          height: 630,
          alt: homeHero.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: [absoluteUrl("/images/home-hero-og.jpg")],
    },
  };
}

export default function HomePage() {
  const posts = getAllPosts().slice(0, 6);

  return (
    <>
      <section className="hero hero--photo">
        <div className="hero-bleed" aria-hidden="false">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={homeHero.src} alt={homeHero.alt} className="hero-bleed__img" width={1800} height={1226} />
          <div className="hero-bleed__shade" />
        </div>
        <div className="shell hero-grid">
          <div className="hero-copy">
            <h1 className="hero-brand">Propagate How-To</h1>
            <p className="hero-lead">Indoor plant propagation with numbers you can follow at the sink.</p>
            <p className="hero-support">
              One URL per intent: a plant-propagation hub, species guides, water propagation, and
              air layering. No duplicate how-to farms, no invented grow-room stories.
            </p>
            <div className="hero-actions">
              <Link href={urlMap.hub.path} className="btn btn--primary">
                Open plant propagation hub
              </Link>
              <Link href="/water-propagation" className="btn btn--ghost">
                Water propagation method
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <h2>Start here</h2>
            <p>
              The canonical map lives at{" "}
              <Link href={urlMap.hub.path}>/plant-propagation</Link>. Species pages link to the
              method they use; method pages list example species.
            </p>
          </div>
          <div className="numbers-strip" aria-label="Typical DIY ranges">
            <div>
              <strong>2–4</strong>
              <span>nodes on vine cuttings</span>
            </div>
            <div>
              <strong>1–2×</strong>
              <span>water changes per week</span>
            </div>
            <div>
              <strong>~1–3&nbsp;in</strong>
              <span>roots before potting</span>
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
            <h2>Latest guides</h2>
            <p>
              Full index on the <Link href={urlMap.hub.path}>plant propagation hub</Link>.
            </p>
          </div>
          <div className="guide-list">
            {posts.map((post) => (
              <GuideRow key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell section-head">
          <h2>What we cover—and what we skip</h2>
          <p>
            Indoor ornamental propagation only. We skip toxicity-treatment advice, foraging ID,
            ponds, and outdoor landscaping. Canonicals assume{" "}
            <a href={absoluteUrl("/")}>{siteConfig.url.replace("https://", "")}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
