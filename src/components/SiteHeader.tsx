import Link from "next/link";
import { siteConfig, urlMap } from "@/lib/site";

/**
 * Search Counsel global chrome (nav): Home, hub, three methods, About.
 * Privacy + Affiliate live in the footer. No species spokes.
 */
const nav = [
  { href: "/", label: "Home" },
  { href: urlMap.hub.path, label: "Propagation" },
  { href: "/water-propagation", label: "Water" },
  { href: "/soil-propagation", label: "Soil" },
  { href: "/air-layering", label: "Air layering" },
  { href: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="brand-mark" aria-label={`${siteConfig.name} home`}>
          <span className="brand-mark__word">Propagate</span>
          <span className="brand-mark__rule" aria-hidden="true" />
          <span className="brand-mark__sub">How-To</span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="site-nav__link">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
