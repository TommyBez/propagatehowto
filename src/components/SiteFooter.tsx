import Link from "next/link";
import { clusters, siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <p className="footer-brand__name">{siteConfig.name}</p>
          <p className="footer-brand__copy">
            Indoor houseplant propagation only. Concrete numbers. No outdoor landscaping, no
            foraging ID, no medical advice.
          </p>
        </div>
        <div>
          <p className="footer-label">Clusters</p>
          <ul className="footer-list">
            {clusters.map((cluster) => (
              <li key={cluster.slug}>
                <Link href={`/guides?cluster=${cluster.slug}`}>{cluster.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-label">Site</p>
          <ul className="footer-list">
            <li>
              <Link href="/guides">All guides</Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
            <li>
              <Link href="/affiliate">Affiliate disclosure</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
            <li>
              <Link href="/feed.xml">RSS</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="shell footer-bottom">
        <p>© {new Date().getFullYear()} {siteConfig.name}. English (US).</p>
      </div>
    </footer>
  );
}
