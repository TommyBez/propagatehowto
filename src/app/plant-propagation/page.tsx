import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GuideRow } from "@/components/GuideRow";
import { JsonLd } from "@/components/JsonLd";
import { PeopleAlsoAsk } from "@/components/PeopleAlsoAsk";
import { hubFaqs } from "@/lib/faq";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { getMethodPosts, getSpeciesPosts } from "@/lib/posts";
import { ogImages } from "@/lib/og";
import { absoluteUrl, robotsForEnvironment, siteConfig, urlMap } from "@/lib/site";

const hubImage = {
  src: "/images/hub-plant-propagation.jpg",
  alt: ogImages.hub.alt,
} as const;

const hubMeta = {
  title: urlMap.hub.title,
  description: urlMap.hub.description,
} as const;

const starterPack = [
  {
    href: "/how-to-propagate-pothos",
    label: "How to propagate pothos",
    note: "soft node cuttings in water or mix; usual first demo.",
  },
  {
    href: "/how-to-propagate-philodendron",
    label: "How to propagate philodendron",
    note: "heartleaf and related stems; water or mix.",
  },
  {
    href: "/how-to-propagate-monstera",
    label: "How to propagate monstera",
    note: "node stem cuttings; air layering when the cane is thick.",
  },
  {
    href: "/how-to-propagate-spider-plant",
    label: "How to propagate spider plant",
    note: "plantlets and runners; water or mix; division.",
  },
  {
    href: "/how-to-propagate-snake-plant",
    label: "How to propagate snake plant",
    note: "rhizome division or leaf sections; variegated chimeras need division.",
  },
  {
    href: "/how-to-propagate-zz-plant",
    label: "How to propagate ZZ plant",
    note: "rhizome division or leaf cuttings; not a pothos-style jar demo on opened primaries.",
  },
  {
    href: "/how-to-propagate-fiddle-leaf-fig",
    label: "How to propagate fiddle leaf fig",
    note: "stem tips and air layering on woody trunks.",
  },
  {
    href: "/how-to-propagate-succulents",
    label: "How to propagate succulents",
    note: "leaf and stem cuttings plus offsets; callus before mix on many fleshy types.",
  },
] as const;

const keepReading = [
  { href: "/water-propagation", label: "Water propagation" },
  { href: "/soil-propagation", label: "Soil propagation" },
  { href: "/air-layering", label: "Air layering" },
  { href: "/how-to-divide-houseplants", label: "How to divide houseplants" },
  { href: "/how-to-propagate-pothos", label: "How to propagate pothos" },
  { href: "/how-to-propagate-philodendron", label: "How to propagate philodendron" },
  { href: "/how-to-propagate-monstera", label: "How to propagate monstera" },
  { href: "/how-to-propagate-spider-plant", label: "How to propagate spider plant" },
  { href: "/how-to-propagate-snake-plant", label: "How to propagate snake plant" },
  { href: "/how-to-propagate-zz-plant", label: "How to propagate ZZ plant" },
  { href: "/how-to-propagate-fiddle-leaf-fig", label: "How to propagate fiddle leaf fig" },
  { href: "/how-to-propagate-succulents", label: "How to propagate succulents" },
  { href: urlMap.tools.dli, label: "Propagation light DLI tool" },
  { href: urlMap.tools.water, label: "Propagation water change calculator" },
  { href: "/best-grow-lights-indoor-propagation", label: "Best grow lights for indoor propagation" },
  { href: "/easiest-plants-to-propagate", label: "Easiest plants to propagate" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const url = absoluteUrl(urlMap.hub.path);
  // Writer SEO titles use " | Propagate How-To"; absolute avoids the layout " · " template.
  const documentTitle = `${hubMeta.title} | ${siteConfig.name}`;
  return {
    title: { absolute: documentTitle },
    description: hubMeta.description,
    alternates: { canonical: url },
    robots: await robotsForEnvironment(),
    openGraph: {
      title: documentTitle,
      description: hubMeta.description,
      url,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: documentTitle,
      description: hubMeta.description,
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
          { name: "Indoor plant propagation", path: urlMap.hub.path },
        ])}
      />
      {faqSchema ? <JsonLd data={faqSchema} /> : null}
      <header className="page-hero">
        <div className="shell">
          <h1>Indoor plant propagation</h1>
          <p>
            Indoor plant propagation grows a new plant from a piece of one already on the shelf: a
            stem cutting, leaf section, runner or pup, divided clump, or an air layer still attached
            to the mother plant. Most houseplants are cloned this way rather than grown from seed.
          </p>
          <figure className="guide-hero-figure">
            <Image
              src={hubImage.src}
              alt={hubImage.alt}
              width={1800}
              height={1202}
              className="guide-hero-figure__img"
              sizes="(max-width: 800px) 100vw, 720px"
              priority
            />
          </figure>
          <p className="page-hero__byline">By {siteConfig.author.name}</p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <p>
            Illinois Extension: vegetative methods give a plant genetically identical to the parent;
            not every plant roots from every part, and a leaf that roots may never make a new stem.
            UNL G1853 and NCSU Wayne County name the same family of home methods: cuttings,
            division, runners, and air layering, with seed as a slower sexual path when the goal is
            not a true clone.
          </p>
          <p>
            Start with{" "}
            <Link href="/water-propagation">water propagation</Link>,{" "}
            <Link href="/soil-propagation">soil propagation</Link>, or{" "}
            <Link href="/air-layering">air layering</Link>, then open a species guide for the plant
            on the shelf. Crowded clumps that already have leaves and roots go to{" "}
            <Link href="/how-to-divide-houseplants">how to divide houseplants</Link>. Jar,
            stick-in-mix, and moss-wrap recipes live in those method guides. Cutting lengths, node
            rules, and plant-specific warnings live in the species guides.
          </p>

          <h2>Water, soil, air layering, or a named plant</h2>
          <p>
            Open a <strong>method</strong> guide when the question is how the technique works: jar
            hygiene, stick-in-mix humidity, or when to sever an air layer.
          </p>
          <ul>
            <li>
              <Link href="/water-propagation">Water propagation</Link>: clear jar, node underwater,
              leaves dry, then pot.
            </li>
            <li>
              <Link href="/soil-propagation">Soil propagation</Link>: node into moist drained mix,
              skip the jar.
            </li>
            <li>
              <Link href="/air-layering">Air layering</Link>: root on the mother plant, cut free
              only after a dense root mass shows.
            </li>
            <li>
              <Link href="/how-to-divide-houseplants">How to divide houseplants</Link>: split a
              crowded clump that already has leaves and roots.
            </li>
          </ul>
          <p>
            Open a <strong>species</strong> guide when the plant on the shelf already decides the
            method: spiderettes for spider plant, leaf sections versus division for snake plant,
            rhizome division for ZZ, woody trunk rules for fiddle leaf fig. Method guides do not
            replace those plant-specific steps.
          </p>
          <p>
            Beginners who only want one first win usually start with{" "}
            <Link href="/how-to-propagate-pothos">how to propagate pothos</Link>. A short indoor
            chooser for easy first plants lives on{" "}
            <Link href="/easiest-plants-to-propagate">easiest plants to propagate</Link>.
          </p>

          <h2>Water vs soil vs air layering</h2>
          <div className="prose-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Method</th>
                  <th scope="col">Best fit</th>
                  <th scope="col">Skip when</th>
                  <th scope="col">Open</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Water</td>
                  <td>
                    Soft node cuttings and plantlets when roots should stay visible; UMD and Clemson
                    name pothos and heartleaf-style vines; Iowa State: many houseplants root in a
                    jar
                  </td>
                  <td>
                    Woody stems that rot before rooting (Mobot flags many woody plants such as
                    hibiscus and citrus); growers who want to skip transplant stress
                  </td>
                  <td>
                    <Link href="/water-propagation">Water propagation</Link>
                  </td>
                </tr>
                <tr>
                  <td>Soil / mix</td>
                  <td>
                    Same soft stems when the goal is fewer moves; UNL: cuttings can root in water,
                    sand, perlite, or vermiculite, but perlite or vermiculite generally gives more
                    satisfactory results; Illinois prefers media because water roots are often weak
                  </td>
                  <td>
                    Thick canes that fail as bare sticks; leaf-only pieces on plants that need a
                    node or a bud
                  </td>
                  <td>
                    <Link href="/soil-propagation">Soil propagation</Link>
                  </td>
                </tr>
                <tr>
                  <td>Air layering</td>
                  <td>
                    Thick or woody stems that still feed from the mother plant; UNL names{" "}
                    <Link href="/how-to-propagate-rubber-plant">rubber plant</Link> and related leggy canes; site method page links monstera and fiddle leaf
                    fig
                  </td>
                  <td>
                    Soft tip cuttings that root easily in a jar or pot; plantlets already formed on
                    runners
                  </td>
                  <td>
                    <Link href="/air-layering">Air layering</Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Iowa State stem-tip (January 2025 review): change jar water one to two times each week;
            transplant near about 1 inch of roots; water-formed roots are coarser and may show
            transplant stress. Same page for media: most houseplant stem cuttings form roots in 3 to
            6 weeks; pot when roots are about 1 inch long or more. NCSU Wayne County: many cuttings
            root in a cup of water; pot as soon as some roots develop; for media, transplant when
            roots are at least an inch long. Illinois: ivy and philodendron root easily in water,
            yet that page does not recommend water because those roots adapt less easily to potting
            mix. Hormone is optional for most easy houseplants (Illinois; NCSU Wayne County:
            usually not necessary) and more useful on stubborn or woody stems (Iowa State; Illinois
            harder-to-root note).
          </p>
          <p>
            Recipes, materials lists, and mistake lists live on the three method guides above. This
            table is only the chooser.
          </p>
        </div>

        <h2 className="hub-section-title">Methods</h2>
        <div className="guide-list">
          {methods.map((post) => (
            <GuideRow key={post.slug} post={post} />
          ))}
        </div>

        <div className="measure">
          <h2>Why cuttings stall: light</h2>
          <p>
            Cuttings without roots cannot drink well. Light that is too dim slows root formation;
            cuttings may rot or dry before roots appear. Iowa State stem-tip: plants need 4 to 6
            hours of bright indirect light; too much light can burn foliage, especially under bags
            or domes; air about 65°F to 75°F helps, with optional media warmth toward about 75°F to
            80°F. UMD water guidance: bright light, not direct sun; about 70°F. UNL and NCSU Wayne
            County warn against cooking a plastic cover or jar in direct sun.
          </p>
          <p>
            If a meter gives a PPFD reading, convert intensity and lamp hours with the{" "}
            <Link href={urlMap.tools.dli}>propagation light DLI tool</Link>. Fixture distance and
            indoor setup notes live on{" "}
            <Link href="/best-grow-lights-indoor-propagation">
              best grow lights for indoor propagation
            </Link>{" "}
            when the window cannot hold that bright-indirect band.
          </p>

          <h2>Species starter pack</h2>
          <p>
            Each guide carries the attributed lengths, weeks, and method choices for that plant.
          </p>
          <ul>
            {starterPack.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>: {item.note}
              </li>
            ))}
          </ul>
          <p>
            The rest of the species guides are listed below these starters. Kitchen-scrap avocado
            pits have their own seed guide and are not part of this indoor cutting set.
          </p>
        </div>

        <h2 className="hub-section-title">Species</h2>
        <div className="guide-list">
          {species.map((post) => (
            <GuideRow key={post.slug} post={post} />
          ))}
        </div>

        <div className="measure">
          <h2>People also ask</h2>
          <PeopleAlsoAsk faqs={hubFaqs} />

          <h2>Keep reading</h2>
          <ul>
            {keepReading.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
