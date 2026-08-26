import type { Metadata } from "next";
import { IBM_Plex_Sans, Literata } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { JsonLd } from "@/components/JsonLd";
import { imageObjectJsonLd, organizationJsonLd, personJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { absoluteUrl, robotsForEnvironment, siteConfig } from "@/lib/site";
import "./globals.css";

const literata = Literata({
  subsets: ["latin"],
  variable: "--font-literata",
  display: "swap",
});

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name} — Indoor plant propagation guides`,
      template: `%s · ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    robots: await robotsForEnvironment(),
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: siteConfig.url,
      siteName: siteConfig.name,
      title: siteConfig.name,
      description: siteConfig.description,
      images: [{ url: absoluteUrl("/og.jpg"), width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: siteConfig.description,
      images: [absoluteUrl("/og.jpg")],
    },
    alternates: {
      canonical: siteConfig.url,
      types: {
        "application/rss+xml": absoluteUrl("/feed.xml"),
      },
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US" className={`${literata.variable} ${plex.variable}`}>
      <body
        style={
          {
            ["--font-display" as string]: "var(--font-literata), Literata, serif",
            ["--font-sans" as string]: "var(--font-plex), 'IBM Plex Sans', sans-serif",
          } as React.CSSProperties
        }
      >
        {/*
          THESIS: Chlorophyll ledger field guide — refuse SaaS icon-card grids and cream/terracotta plant blogs.
          OWN-WORLD: Cool sage canvas, ink charcoal, one leaf accent; Literata + IBM Plex Sans; hairline rules; short-measure body with margin apparatus for DIY numbers.
          STORY: Reader picks a method or species, gets concrete numbers, follows related guides in the cluster.
          FIRST VIEWPORT: Brand “Propagate How-To” at hero scale, one headline, one sentence, CTA to hub, full-bleed real propagation photo.
          FORM: Field-guide greenhouse log (brief-pinned), seed 019b721d, raised with centre-rail reference discipline.
          FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
        */}
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={personJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <JsonLd data={imageObjectJsonLd()} />
        <SiteHeader />
        <main className="site-main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
