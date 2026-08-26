import Link from "next/link";
import { siteConfig } from "@/lib/site";

const nav = [
  { href: "/guides", label: "Guides" },
  { href: "/guides?cluster=water", label: "Water" },
  { href: "/guides?cluster=soil", label: "Soil" },
  { href: "/about", label: "About" },
];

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
