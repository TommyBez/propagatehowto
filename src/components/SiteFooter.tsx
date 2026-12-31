import Link from "next/link";
import { siteConfig, toolRegistry, urlMap, type ToolKey } from "@/lib/site";

/** Search Counsel footer Map — hub + methods + commercial guides. Tools come from toolRegistry. No species spokes. */
const chromeMap = [
  { href: "/", label: "Home" },
  { href: urlMap.hub.path, label: urlMap.hub.label },
  { href: "/water-propagation", label: "Water propagation" },
  { href: "/soil-propagation", label: "Soil propagation" },
  { href: "/air-layering", label: "Air layering" },
  { href: "/how-to-divide-houseplants", label: "Divide houseplants" },
  { href: "/best-grow-lights-indoor-propagation", label: "Grow lights" },
  { href: "/easiest-plants-to-propagate", label: "Easiest plants to propagate" },
] as const;

/** Short chrome labels; hrefs stay on toolRegistry / urlMap.tools. */
const chromeToolLabels: Record<ToolKey, string> = {
  dli: "Light calculator",
  water: "Water calculator",
  method: "Method calculator",
};

const chromeTools = (Object.keys(toolRegistry) as ToolKey[]).map((key) => ({
  href: toolRegistry[key].href,
  label: chromeToolLabels[key],
}));

const chromeSite = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/affiliate", label: "Affiliate" },
] as const;

export function SiteFooter() {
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
            {chromeMap.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-label">Tools</p>
          <ul className="footer-list">
            {chromeTools.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-label">Site</p>
          <ul className="footer-list">
            {chromeSite.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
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
