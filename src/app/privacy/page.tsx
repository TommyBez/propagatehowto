import type { Metadata } from "next";
import { absoluteUrl, robotsForEnvironment, siteConfig } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Privacy",
    description: "Privacy policy for Propagate How-To.",
    alternates: { canonical: absoluteUrl("/privacy") },
    robots: await robotsForEnvironment(),
  };
}

export default function PrivacyPage() {
  return (
    <>
      <header className="page-hero">
        <div className="shell">
          <h1>Privacy</h1>
          <p>How Propagate How-To handles information on this publishing site.</p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <h2>What we collect</h2>
          <p>
            This site is primarily static editorial content. We do not require an account to read
            guides. Server or hosting logs may record standard request data such as IP address, user
            agent, and requested URL for security and reliability.
          </p>
          <h2>Cookies and analytics</h2>
          <p>
            If analytics or affiliate cookies are added later, they will be disclosed here and on
            the affiliate page. Until then, treat the site as editorial content served without a
            marketing pixel requirement.
          </p>
          <h2>External links</h2>
          <p>
            Guides may link to tools, retailers, or reference sites. Their privacy practices are
            their own. Review those policies before purchasing or submitting personal information.
          </p>
          <h2>Contact</h2>
          <p>
            Questions about this policy:{" "}
            <a href={`mailto:${siteConfig.organization.email}`}>{siteConfig.organization.email}</a>.
          </p>
          <p>
            Last updated: August 26, 2026. Canonical page: {absoluteUrl("/privacy")}.
          </p>
        </div>
      </div>
    </>
  );
}
