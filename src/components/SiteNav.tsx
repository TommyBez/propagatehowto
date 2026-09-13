"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

/** Primary nav — marks the current page for assistive tech and the underline. */
export function SiteNav({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="site-nav" aria-label="Primary">
      {items.map((item) => {
        const current = item.href === "/" ? pathname === "/" : pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="site-nav__link"
            aria-current={current ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
