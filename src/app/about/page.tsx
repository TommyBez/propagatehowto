import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, robotsForEnvironment, siteConfig } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "About",
    description:
      "About Propagate How-To: indoor houseplant propagation field guides with concrete DIY numbers.",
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
            A field-guide publishing site for indoor houseplant propagation. We write for people
            standing at a kitchen sink with scissors, a jar, and a timer—not for landscaping crews.
          </p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <h2>Editorial voice</h2>
          <p>
            Guides are written by <strong>Propagate How-To editors</strong>—no invented personal titles,
            no first-person grow-room memoir, and no fake USDA-zone claims. Dates on each article are
            real publish and update stamps.
          </p>
          <h2>What you will find</h2>
          <p>
            Step-by-step guides for water cuttings, soil cuttings, leaf cuttings, division, pups,
            node cuttings, and air layering. Common plants only: pothos, snake plant, monstera,
            spider plant, ZZ plant, fiddle leaf fig, philodendron, and succulents. One URL per
            plant—no synonym duplicates.
          </p>
          <h2>How we write numbers</h2>
          <p>
            Every guide aims for measurable DIY ranges: node counts, water-change days, root length
            before potting, pot inches, mix ratios, humidity, light distance, and typical USD costs
            for jars, pots, and mix. Ranges reflect common indoor home conditions, not greenhouse
            production specs.
          </p>
          <h2>What we skip</h2>
          <p>
            Patented or PPAF cultivars, foraging identification, psychedelic plants, outdoor
            landscaping, ponds, and medical or toxicity-treatment advice. If a plant is unsafe to
            ingest or handle for pets or people, seek a veterinarian or physician—do not use this
            site for that.
          </p>
          <h2>Canonical home</h2>
          <p>
            Content is published for <strong>{siteConfig.url}</strong>. Preview deployments may use
            other hosts; canonical tags and the sitemap still point at the production domain.
          </p>
          <p>
            Start with the <Link href="/guides">guides index</Link> or read the{" "}
            <Link href="/affiliate">affiliate disclosure</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
