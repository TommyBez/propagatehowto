import type { Metadata } from "next";
import { absoluteUrl, robotsForEnvironment, siteConfig } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Affiliate disclosure",
    description: "Affiliate disclosure for Propagate How-To product and tool recommendations.",
    alternates: { canonical: absoluteUrl("/affiliate") },
    robots: await robotsForEnvironment(),
  };
}

export default function AffiliatePage() {
  return (
    <>
      <header className="page-hero">
        <div className="shell">
          <h1>Affiliate disclosure</h1>
          <p>
            Some links on Propagate How-To may earn a commission if you buy—at no extra cost to you.
          </p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <h2>How recommendations work</h2>
          <p>
            When we mention jars, pots, soil mixes, shears, or humidity tools, we aim for concrete
            sizes and USD price bands first. If an affiliate program exists for a retailer we name,
            we may use a tracked link. Commissions never change the DIY numbers in the guide.
          </p>
          <h2>Editorial independence</h2>
          <p>
            We do not accept payment to invent propagation timelines or to promote patented
            cultivars we refuse to cover. Product mentions should remain replaceable with generic
            equivalents you already own.
          </p>
          <h2>Questions</h2>
          <p>
            Email <a href={`mailto:${siteConfig.organization.email}`}>{siteConfig.organization.email}</a>.
          </p>
        </div>
      </div>
    </>
  );
}
