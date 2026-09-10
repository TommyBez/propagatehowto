import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GuideRow } from "@/components/GuideRow";
import { JsonLd } from "@/components/JsonLd";
import { PeopleAlsoAsk } from "@/components/PeopleAlsoAsk";
import { hubFaqs } from "@/lib/faq";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { getMethodPosts, getSpeciesPosts } from "@/lib/posts";
import { absoluteUrl, robotsForEnvironment, siteConfig, urlMap } from "@/lib/site";

const hubImage = {
  src: "/images/hub-plant-propagation.jpg",
  og: "/images/hub-plant-propagation-og.jpg",
  alt: "Three glass jars of houseplant cuttings rooting in water on a sunlit windowsill",
} as const;

const hubMeta = {
  title: "How to propagate indoor plants: methods and species index | Propagate How-To",
  description: urlMap.hub.description,
} as const;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: hubMeta.title },
    description: hubMeta.description,
    alternates: { canonical: absoluteUrl(urlMap.hub.path) },
    robots: await robotsForEnvironment(),
    openGraph: {
      title: hubMeta.title,
      description: hubMeta.description,
      url: absoluteUrl(urlMap.hub.path),
      type: "website",
      images: [{ url: absoluteUrl(hubImage.og), width: 1200, height: 630, alt: hubImage.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: hubMeta.title,
      description: hubMeta.description,
      images: [absoluteUrl(hubImage.og)],
    },
  };
}

export default function PlantPropagationHubPage() {
  const species = getSpeciesPosts();
  const methods = getMethodPosts();
  const faqSchema = faqPageJsonLd(hubFaqs);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Plant propagation", path: urlMap.hub.path },
        ])}
      />
      {faqSchema ? <JsonLd data={faqSchema} /> : null}
      <header className="page-hero">
        <div className="shell">
          <h1>Plant propagation</h1>
          <div className="tldr" id="answer">
            <p className="tldr__label">Quick answer</p>
            <p>
              Indoor plant propagation grows new plants from cuttings, seeds, pups, leaves, or air
              layers. Start with a method page for{" "}
              <Link href="/water-propagation">water jars</Link>,{" "}
              <Link href="/soil-propagation">soil cuttings</Link>, or{" "}
              <Link href="/air-layering">air layering</Link>, then open the species guide for the
              plant on your shelf. Beginners usually start with{" "}
              <Link href="/how-to-propagate-pothos">how to propagate pothos</Link>.
            </p>
          </div>
          <figure className="guide-hero-figure">
            <Image
              src={hubImage.src}
              alt={hubImage.alt}
              width={1800}
              height={1202}
              className="guide-hero-figure__img"
              sizes="(max-width: 800px) 100vw, 720px"
            />
          </figure>
          <p className="filter-note" style={{ marginTop: "1rem" }}>
            By {siteConfig.author.name}
          </p>
        </div>
      </header>
      <div className="shell" style={{ padding: "2rem 0 4rem" }}>
        <h2 className="hub-section-title">Tools</h2>
        <p>
          If you have a PPFD reading, the{" "}
          <Link href={urlMap.tools.dli}>propagation light DLI calculator</Link> turns intensity
          and lamp hours into a daily total. Fixture distance and indoor setup notes live on{" "}
          <Link href="/best-grow-lights-indoor-propagation">
            best grow lights for indoor propagation
          </Link>
          .
        </p>

        <h2 className="hub-section-title">Methods</h2>
        <div className="guide-list">
          {methods.map((post) => (
            <GuideRow key={post.slug} post={post} />
          ))}
        </div>

        <h2 className="hub-section-title">Species</h2>
        <div className="guide-list">
          {species.map((post) => (
            <GuideRow key={post.slug} post={post} />
          ))}
        </div>

        <h2 className="hub-section-title">People also ask</h2>
        <PeopleAlsoAsk faqs={hubFaqs} />

        <p className="filter-note" style={{ marginTop: "2rem" }}>
          Kitchen-scrap avocado pits have their own page:{" "}
          <Link href="/how-to-propagate-avocado-seed">How to Propagate an Avocado Seed</Link>. That
          guide links back here only.
        </p>
      </div>
    </>
  );
}
