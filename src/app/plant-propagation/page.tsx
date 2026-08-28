import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GuideRow } from "@/components/GuideRow";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getMethodPosts, getSpeciesPosts } from "@/lib/posts";
import { absoluteUrl, robotsForEnvironment, siteConfig, urlMap } from "@/lib/site";

const hubImage = {
  src: "/images/hub-plant-propagation.jpg",
  og: "/images/hub-plant-propagation-og.jpg",
  alt: "Three glass jars of houseplant cuttings rooting in water on a sunlit windowsill",
} as const;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: urlMap.hub.title,
    description: urlMap.hub.description,
    alternates: { canonical: absoluteUrl(urlMap.hub.path) },
    robots: await robotsForEnvironment(),
    openGraph: {
      title: urlMap.hub.title,
      description: urlMap.hub.description,
      url: absoluteUrl(urlMap.hub.path),
      type: "website",
      images: [{ url: absoluteUrl(hubImage.og), width: 1200, height: 630, alt: hubImage.alt }],
    },
    twitter: {
      card: "summary_large_image",
      images: [absoluteUrl(hubImage.og)],
    },
  };
}

export default function PlantPropagationHubPage() {
  const species = getSpeciesPosts();
  const methods = getMethodPosts();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Plant propagation", path: urlMap.hub.path },
        ])}
      />
      <header className="page-hero">
        <div className="shell">
          <h1>Plant propagation</h1>
          <div className="tldr" id="answer">
            <p className="tldr__label">Quick answer</p>
            <p>
              Plant propagation multiplies indoor plants from cuttings, seeds, pups, leaves, or air
              layers. Start with a method page for{" "}
              <Link href="/water-propagation">water jars</Link>,{" "}
              <Link href="/soil-propagation">soil cuttings</Link>, or{" "}
              <Link href="/air-layering">air layering</Link>, then open a species guide—beginners
              usually start with{" "}
              <Link href="/how-to-propagate-pothos">how to propagate pothos</Link>
              —then snake plant, monstera, and other common houseplants. This hub is the primary
              plant-propagation page—not a second generic “how to propagate plants” URL.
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
        <section className="paa" aria-label="People also ask">
          <details>
            <summary>Can you root cuttings in just water?</summary>
            <p>
              Yes—many soft-stem houseplants root in a clean jar of water if a node stays submerged
              and leaves stay dry. Change the water about once or twice a week, then pot when roots
              are roughly an inch long. See the full{" "}
              <Link href="/water-propagation">water propagation</Link> method, or start with{" "}
              <Link href="/how-to-propagate-pothos">pothos</Link>.
            </p>
          </details>
          <details>
            <summary>How long do cuttings take to root?</summary>
            <p>
              Soft vines like pothos or philodendron often show roots in one to a few weeks; woody
              stems and leaf cuttings can take a month or more. Warmth, bright indirect light, and
              clean water or lightly moist mix matter more than rushing. Thick canes that struggle as
              bare cuttings may do better with{" "}
              <Link href="/air-layering">air layering</Link>.
            </p>
          </details>
          <details>
            <summary>Which houseplants are easiest to propagate?</summary>
            <p>
              Beginners usually succeed with node cuttings of{" "}
              <Link href="/how-to-propagate-pothos">pothos</Link> and{" "}
              <Link href="/how-to-propagate-philodendron">philodendron</Link>, spiderette pups from{" "}
              <Link href="/how-to-propagate-spider-plant">spider plant</Link>, and division or leaf
              sections of <Link href="/how-to-propagate-snake-plant">snake plant</Link>.{" "}
              <Link href="/how-to-propagate-monstera">Monstera</Link> works from a node cutting too,
              but needs that joint—leaf-only pieces fail.
            </p>
          </details>
          <details>
            <summary>Do you need rooting hormone?</summary>
            <p>
              Optional for most easy houseplant cuttings. A clean cut, a node in contact with water
              or moist mix, and steady humidity matter more. Hormone can help stubborn or woody
              stems—especially when you{" "}
              <Link href="/air-layering">air-layer</Link> a thick cane still attached to the plant.
            </p>
          </details>
          <details>
            <summary>Do cuttings grow better in water or soil?</summary>
            <p>
              Neither wins for every plant. Water makes roots easy to see; soil skips the transplant
              step and often grows finer roots. Pick based on the species and whether you want a
              visible jar demo—compare both on the{" "}
              <Link href="/water-propagation">water propagation</Link> and{" "}
              <Link href="/soil-propagation">soil propagation</Link> method pages.
            </p>
          </details>
          <details>
            <summary>Can you put cuttings straight into soil?</summary>
            <p>
              Yes. Stick a node into lightly moist mix, keep humidity up, and avoid soggy pots.
              Water jars are optional demos, not a required first stage. See the full{" "}
              <Link href="/soil-propagation">soil propagation</Link> guide. For thick woody stems that
              might rot as leafless sticks, root on the mother plant first with{" "}
              <Link href="/air-layering">air layering</Link>.
            </p>
          </details>
        </section>

        <p className="filter-note" style={{ marginTop: "2rem" }}>
          Looking for kitchen-scrap avocado pits? That lives at{" "}
          <Link href="/how-to-propagate-avocado-seed">How to Propagate an Avocado Seed</Link> and
          links only back here.
        </p>
      </div>
    </>
  );
}
