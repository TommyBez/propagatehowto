import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { GuideRow } from "@/components/GuideRow";
import { ogImages } from "@/lib/og";
import { getAllPosts } from "@/lib/posts";
import {
  robotsForEnvironment,
  siteConfig,
  toolRegistry,
  urlMap,
  type ToolKey,
} from "@/lib/site";

const homeHero = {
  src: "/images/home-hero.jpg",
  alt: ogImages.home.alt,
} as const;

const homeMeta = {
  title: "Indoor houseplant propagation guides | Propagate How-To",
  description:
    "Root indoor plant cuttings with numbers you can follow at the sink. Guides for pothos, snake plant, monstera, water propagation, and air layering.",
} as const;

const pothosPath = "/how-to-propagate-pothos";
const growLightsPath = "/best-grow-lights-indoor-propagation";

const homeToolCopy: Record<
  ToolKey,
  { title: string; line: string; cta: string; aside?: ReactNode }
> = {
  dli: {
    title: "Propagation light calculator",
    line: "Turn a PPFD reading and lamp hours into a daily light total for cuttings.",
    cta: "Open the light calculator",
    aside: (
      <>
        Fixture distance notes live on{" "}
        <Link href={growLightsPath}>best grow lights for indoor propagation</Link>.
      </>
    ),
  },
  water: {
    title: "Propagation water change calculator",
    line: "Enter days since the last jar change and how the water looks. Get Change now, Change today, or On track.",
    cta: "Open the water calculator",
    aside: (
      <>
        Full jar steps live on <Link href="/water-propagation">water propagation</Link>.
      </>
    ),
  },
  method: {
    title: "Propagation method calculator",
    line: "Choose one of 16 common houseplants to see how to propagate it, from stem and leaf cuttings to division.",
    cta: "Open the method calculator",
  },
};

const homeTools = (Object.keys(toolRegistry) as ToolKey[]).map((key) => ({
  key,
  href: toolRegistry[key].href,
  ...homeToolCopy[key],
}));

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
    },
    twitter: {
      card: "summary_large_image",
      title: homeMeta.title,
      description: homeMeta.description,
    },
  };
}

export default function HomePage() {
  const posts = getAllPosts()
    .filter((post) => post.section !== "guide")
    .slice(0, 6);

  return (
    <>
      <section className="hero hero--photo">
        <div className="hero-bleed">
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
            <p className="hero-support">Concrete numbers for home jars and pots. No grow-room stories.</p>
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
              <span>
                <Link href={urlMap.tools.water}>water changes a week</Link>
              </span>
            </div>
            <div>
              <strong>~1–3&nbsp;in</strong>
              <span>roots before you pot</span>
            </div>
            <div>
              <strong>$8–$25</strong>
              <span>
                starter kit range (USD).{" "}
                <Link href={growLightsPath}>Grow lights</Link>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head section-head--stack">
            <h2>Tools</h2>
            <p>Calculators for light on the leaf, water in the jar, and which method to start with.</p>
          </div>
          <div className="tool-grid">
            {homeTools.map((tool) => (
              <article key={tool.key} className="tool-spot">
                <h3>{tool.title}</h3>
                <p className="tool-spot__line">{tool.line}</p>
                <div className="hero-actions">
                  <Link href={tool.href} className="btn btn--primary">
                    {tool.cta}
                  </Link>
                </div>
                {tool.aside ? <p className="tool-spot__aside">{tool.aside}</p> : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell section-head section-head--stack">
          <h2>Cuttings rot when the steps skip the numbers</h2>
          <p>
            You drop a pothos in a jar and hope, or you watch a long video that never says how many
            nodes to take, how often to change the water, or when roots are long enough to pot. These
            guides put those numbers next to the steps.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head section-head--stack">
            <h2>How to start</h2>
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
                <p>Water, soil, or air layering. Pick one path for this cutting.</p>
              </div>
            </li>
            <li>
              <span className="step-list__n" aria-hidden="true">
                3
              </span>
              <div>
                <strong>Wait for the number, then pot</strong>
                <p>Usually 1–3 inches of root, then move to mix.</p>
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
            <li>Guides use node counts, water-change cadence, and root length before potting.</li>
            <li>Each guide is for one plant or one method, so you open the one that matches the job.</li>
            <li>Indoor houseplants only. We skip ponds, foraging, and medical plant advice.</li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <h2>Pick the plant on your shelf</h2>
            <p>
              Featured guides below. See{" "}
              <Link href={urlMap.hub.path}>all guides</Link> for every plant and method.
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
          <h2>What these guides leave out</h2>
          <p>
            Indoor ornamental propagation only. No toxicity-treatment advice, no foraging ID, no
            outdoor landscaping. If your plant is not in the guides yet, start from a close relative
            or the water, soil, or air-layering method that fits the cutting.
          </p>
        </div>
      </section>

      <section className="section section--cta">
        <div className="shell">
          <div className="section-head section-head--stack">
            <h2>Start with pothos, or browse every guide</h2>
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
