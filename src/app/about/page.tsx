import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, robotsForEnvironment } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "About",
    description:
      "Indoor houseplant propagation guides for home. Written by Propagate How-To editors, with real dates and numbers you can use at a sink or window.",
    alternates: { canonical: absoluteUrl("/about") },
    robots: await robotsForEnvironment(),
  };
}

export default function AboutPage() {
  return (
    <>
      <header className="page-hero">
        <div className="shell">
          <h1>About Propagate How-To</h1>
          <p>
            Propagate How-To publishes indoor houseplant propagation guides for people doing this at
            home. The plant list lives on{" "}
            <Link href="/plant-propagation">plant propagation</Link>. Method overviews are{" "}
            <Link href="/water-propagation">water propagation</Link>,{" "}
            <Link href="/soil-propagation">soil propagation</Link>, and{" "}
            <Link href="/air-layering">air layering</Link>.
          </p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <h2>How the guides are written</h2>
          <p>
            Propagate How-To editors write them. Each article has a real publish date and, when the
            page changes, a real update date.
          </p>
          <p>
            A guide names numbers you can use at a sink or a window: how many nodes, how often to
            change the water, how long roots should be before you pot, pot size in inches, mix, how
            far a light sits, and typical US prices for a jar, a pot, and mix. Those figures are for
            a home.
          </p>
          <h2>What we skip</h2>
          <p>
            Patented or PPAF cultivars. Foraging and plant ID in the wild. Psychedelic plants.
            Outdoor landscaping. Ponds. Medical or toxicity treatment. If a plant is unsafe to ingest
            or handle for pets or people, talk to a veterinarian or a physician. Do not use this site
            for that.
          </p>
          <h2>Where to start</h2>
          <p>
            Open <Link href="/plant-propagation">plant propagation</Link>. If you buy through links
            on the site, the <Link href="/affiliate">affiliate disclosure</Link> explains how that
            works.
          </p>
        </div>
      </div>
    </>
  );
}
