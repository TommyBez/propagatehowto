import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { GuideRow } from "@/components/GuideRow";
import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, robotsForEnvironment, siteConfig, urlMap } from "@/lib/site";

const homeHero = {
  src: "/images/home-hero.jpg",
  alt: "Two heart-shaped green cutting leaves rooting in a clear glass vase of water on a bright white surface",
} as const;

const homeMeta = {
  title: "Indoor houseplant propagation guides | Propagate How-To",
  description:
    "Root indoor plant cuttings with numbers you can follow. Pothos, snake plant, monstera, water propagation, and air layering. One guide per plant.",
} as const;

/** Newest guides plus snake + avocado so home in-body links cover every sitemap species URL. */
const homeGuideExtraSlugs = [
  "how-to-propagate-snake-plant",
  "how-to-propagate-avocado-seed",
] as const;

const pothosPath = "/how-to-propagate-pothos";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: homeMeta.title },
    description: homeMeta.description,
    alternates: { canonical: siteConfig.url },
    robots: await robotsForEnvironment(),
    openGraph: {
      title: homeMeta.title,
      description: homeMeta.description,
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
      title: homeMeta.title,
      description: homeMeta.description,
      images: [absoluteUrl("/images/home-hero-og.jpg")],
    },
  };
}

export default function HomePage() {
  const allPosts = getAllPosts();
  const selected = allPosts.slice(0, 6);
  const selectedSlugs = new Set(selected.map((post) => post.slug));
  for (const slug of homeGuideExtraSlugs) {
    if (selectedSlugs.has(slug)) continue;
    const extra = allPosts.find((post) => post.slug === slug);
    if (extra) selected.push(extra);
  }
  const posts = selected;

  return (
    <>
      <section className="hero hero--photo">
        <div className="hero-bleed" aria-hidden="false">
          <Image
            src={homeHero.src}
            alt={homeHero.alt}
            className="hero-bleed__img"
            fill
            priority
            sizes="100vw"
          />
          <div className="hero-bleed__shade" />
        </div>
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow">Propagate How-To</p>
            <h1 className="hero-title">Get a second plant from the one you already own</h1>
            <p className="hero-lead">
              Cut a node, set it in water or soil, and follow the numbers. Guides for pothos, snake
              plant, monstera, and the other houseplants people actually try.
            </p>
            <p className="hero-support">One page per plant or method. No grow-room stories.</p>
            <div className="hero-actions">
              <Link href={pothosPath} className="btn btn--primary">
                Start with pothos
              </Link>
              <Link href="/water-propagation" className="btn btn--ghost">
                Root a cutting in water
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="numbers-strip" aria-label="Typical DIY ranges">
            <div>
              <strong>2–4</strong>
              <span>nodes on a vine cutting</span>
            </div>
            <div>
              <strong>1–2×</strong>
              <span>water changes a week</span>
            </div>
            <div>
              <strong>~1–3&nbsp;in</strong>
              <span>roots before you pot</span>
            </div>
            <div>
              <strong>$8–$25</strong>
              <span>if you buy a starter kit (USD)</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell section-head section-head--stack">
          <h2>You snip a cutting. Three weeks later it&apos;s mush.</h2>
          <p>
            You drop a pothos in a jar and hope. Or you watch a 20-minute video that never says how
            many nodes, how often to change the water, or when the roots are long enough to pot. Most
            propagation pages list 40 plants and guess. That&apos;s why cuttings rot.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head section-head--stack">
            <h2>Here&apos;s how to do it</h2>
          </div>
          <ol className="step-list">
            <li>
              <span className="step-list__n" aria-hidden="true">
                1
              </span>
              <div>
                <strong>Pick the plant on your shelf</strong>
                <p>Open the guide for that species.</p>
              </div>
            </li>
            <li>
              <span className="step-list__n" aria-hidden="true">
                2
              </span>
              <div>
                <strong>Use one method</strong>
                <p>Water, soil, or air layering. Not all three at once.</p>
              </div>
            </li>
            <li>
              <span className="step-list__n" aria-hidden="true">
                3
              </span>
              <div>
                <strong>Wait for the number, then pot</strong>
                <p>Usually 1–3 inches of root, not &ldquo;when it looks ready.&rdquo;</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head section-head--stack">
            <h2>What you get from these guides</h2>
          </div>
          <ul className="benefit-list">
            <li>Numbers you can check at the sink, not vibes.</li>
            <li>One page per question. Pothos is pothos. Water is water.</li>
            <li>Indoor houseplants only. We skip ponds, foraging, and medical plant advice.</li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <h2>Pick the plant on your shelf</h2>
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
        <div className="shell section-head section-head--stack">
          <h2>What we skip on purpose</h2>
          <p>
            Indoor ornamental propagation only. No toxicity-treatment advice, no foraging ID, no
            outdoor landscaping. If your plant isn&apos;t on the hub, we haven&apos;t written it yet.
          </p>
        </div>
      </section>

      <section className="section section--cta">
        <div className="shell">
          <div className="section-head section-head--stack">
            <h2>Your next plant is already on the one you have.</h2>
          </div>
          <div className="hero-actions">
            <Link href={pothosPath} className="btn btn--primary">
              Start with pothos
            </Link>
            <Link href={urlMap.hub.path} className="btn btn--ghost">
              See every guide
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
