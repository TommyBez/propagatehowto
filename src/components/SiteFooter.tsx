import Link from "next/link";
import { getMethodPosts, getSpeciesPosts } from "@/lib/posts";
import { siteConfig, urlMap } from "@/lib/site";

export function SiteFooter() {
  const methods = getMethodPosts();
  // Full species/seed index so crawl spokes (incl. pothos, snake, avocado) stay linked sitewide.
  const species = getSpeciesPosts();

  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <p className="footer-brand__name">{siteConfig.name}</p>
          <p className="footer-brand__copy">
            Indoor plant propagation only. Concrete numbers. No outdoor landscaping, no foraging ID,
            no medical advice.
          </p>
        </div>
        <div>
          <p className="footer-label">Map</p>
          <ul className="footer-list">
            <li>
              <Link href={urlMap.hub.path}>Plant propagation hub</Link>
            </li>
            {methods.map((post) => (
              <li key={post.slug}>
                <Link href={`/${post.slug}`}>{post.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-label">Site</p>
          <ul className="footer-list">
            {species.map((post) => (
              <li key={post.slug}>
                <Link href={`/${post.slug}`}>{post.title}</Link>
              </li>
            ))}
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
        <p>
          © {new Date().getFullYear()} {siteConfig.name}. English (US).
        </p>
      </div>
    </footer>
  );
}
