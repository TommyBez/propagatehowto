import type { Metadata } from "next";
import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { InlineLinks } from "@/components/InlineLinks";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/jsonld";
import { ogImages } from "@/lib/og";
import {
  METHODS,
  METHOD_TOOL_DATE,
  PLANTS,
  SOURCES,
  type Plant,
  type SourceId,
} from "@/lib/propagation-method";
import { absoluteUrl, robotsForEnvironment, urlMap } from "@/lib/site";
import { MethodCalculator } from "./method-calculator";

const toolPath = urlMap.tools.method;

const toolMeta = {
  title: "Propagation Method Calculator",
  description:
    "Choose one of 16 common houseplants to see how to propagate it, from stem and leaf cuttings to division, with links to step-by-step guides.",
  keywords: [
    "propagation method calculator",
    "which propagation method",
    "how to propagate houseplants",
    "propagation by plant",
    "water or soil propagation",
  ],
};

const leadFigure = {
  src: "/images/propagation-method-calculator-three-starts.webp",
  alt: "Labeled diagram with three examples. A pothos stem cutting shows the stem, nodes, leaf blade and petiole. An African violet leaf petiole cutting shows the leaf blade and petiole. A spider plant shows the parent plant, a runner and a plantlet.",
  caption:
    "Three ways houseplants make new plants: a pothos stem cutting, an African violet leaf petiole cutting, and a spider plant plantlet on its runner.",
  width: 1600,
  height: 900,
} as const;

const quickAnswer =
  "Different plants have optimal propagation methods based on factors like physiology, size, and growth habit (Iowa State). Pothos grows from stem cuttings, which Clemson Extension says can be easily rooted in soil or water. African violets are easily propagated by leaf cuttings (Iowa State), and peace lilies are propagated by division (Iowa State, Nebraska Extension). Choose your plant below to see where to start, what to take or divide, and where to root a cutting.";

const howToUse = [
  "Choose your plant from the list.",
  "Open More options if you want a certain method, want to root cuttings in water or mix, or your plant is variegated, large or leggy, or a spider plant without plantlets.",
  "Read the method under Start with, then the other methods listed for your plant.",
  "Open your plant's guide for the full steps.",
];

const afterTable = [
  "\"No\" under water rooting means water isn't one of the options listed here for that plant.",
  "Extension lists don't always name the same methods. NC State's plant profile for snake plant lists division and stem cutting, while Illinois Extension, Nebraska Extension and Iowa State describe leaf cuttings and division for snake plant. Nebraska Extension lists tip cuttings and stem cuttings for jade plant, while Wisconsin Extension and Iowa State also describe jade leaf cuttings. Nebraska Extension lists air layering and seeds for rubber plant, while Illinois Extension lists stem cuttings and air layering. Illinois Extension lists stem cuttings, division and specialized structures for Boston fern, while Nebraska Extension lists division and runners. Illinois Extension lists stem cuttings, leaf cuttings and division for African violet, while Iowa State and Nebraska Extension describe leaf cuttings and division. NC State says Schlumbergera may be propagated by stem or root cuttings.",
  "Stem cuttings are covered in [petiole vs. stem cutting](/petiole-vs-stem-cutting), [what is a node on a plant](/what-is-a-node-on-a-plant) and [node vs. internode](/node-vs-internode). For pothos, see also [aerial root vs. node](/aerial-root-vs-node). Leaf cuttings are covered in [leaf cuttings](/leaf-cuttings). Division and offsets are covered in [how to divide houseplants](/how-to-divide-houseplants), and air layering in [air layering](/air-layering).",
];

const howItChooses = [
  "Your answer to \"Anything else about your plant?\" comes first. A variegated snake plant gets division only, because Nebraska Extension says leaf cuttings produce the non-variegated type. A variegated jade plant gets a stem cutting only, as NC State advises. A large or leggy rubber plant gets air layering first, which Nebraska Extension calls extremely useful for shortening leggy rubber plants. A spider plant with no plantlets gets division. For other plants, the option doesn't change the methods.",
  "If you picked a preferred method and your plant has it, that method moves to the top. If it doesn't, the result says so and shows the methods listed for your plant.",
  "If you picked water, the result uses water when a university source names your plant for water rooting. Otherwise the cutting is shown in soil or rooting mix. If you picked soil or rooting mix, cuttings are shown in that mix. Iowa State describes rooting media such as perlite, vermiculite and mixes for cuttings.",
];

const waterOrMix = [
  "Pothos, heartleaf philodendron, Monstera deliciosa, wax plant and coleus have water rooting listed here. Clemson Extension says pothos stem cuttings can be easily rooted in soil or water. University of Maryland Extension lists golden pothos, heartleaf philodendron and coleus among plants that can be propagated from stem cuttings placed in clean, plain tap water. The University of Minnesota says Monstera cuttings can be rooted in plain water, and Iowa State says a hoya node can go into water, moist sphagnum, or a light propagation mix. NC State says coleus cuttings are easily rooted in water or clean potting soil.",
  "Illinois Extension says that although some plants such as ivy and philodendron will root easily in water, it does not recommend doing this, because roots that develop in water are often weak and do not adapt as easily to potting mix as those formed in rooting media. Nebraska Extension says some plants are easy to root in water, but perlite or vermiculite generally gives more satisfactory results. Iowa State says most succulents do not root well in a glass of water.",
  "For cuttings rooted in mix, see [soil propagation](/soil-propagation). For cuttings in a jar, see [water propagation](/water-propagation).",
];

/** One entry per paragraph, so the page and the FAQPage data share the same answers. */
const toolFaqs = [
  {
    question: "What if my plant isn't listed?",
    answer: [
      "The list has 16 houseplants, and each one links to its own guide. For a general look at cuttings, division and layering, see [plant propagation](/plant-propagation).",
    ],
  },
  {
    question: "Can I propagate a plant from just a leaf?",
    answer: [
      "Some plants can. Iowa State says leaf petiole cuttings work well for species such as African violet, peperomia, and ZZ plant, and that leaf section cuttings work well for species such as snake plant. NC State says leaf cuttings do not include an axillary bud, so they can be used only for plants that are capable of forming adventitious buds. Other plants need a node. The University of Minnesota says Monstera deliciosa cuttings that lack a node and axillary bud, such as the leaves, will not produce new growth and ultimately will rot.",
      "NC State lists hoya among the plants that can be propagated by leaf petiole cuttings. Iowa State says hoya leaf cuttings will often root, but will not form a vine unless a node is also attached.",
    ],
  },
  {
    question: "Which plants in this tool can root in water?",
    answer: [
      "Water rooting is listed here for pothos, heartleaf philodendron, Monstera deliciosa, wax plant and coleus. Clemson Extension says pothos stem cuttings can be easily rooted in soil or water. University of Maryland Extension lists golden pothos, heartleaf philodendron and coleus among good choices for stem cuttings in water. The University of Minnesota says Monstera cuttings can be rooted in plain water, and Iowa State says a hoya node can be placed into water. Illinois Extension does not recommend rooting in water, because water roots are often weak and adapt less easily to potting mix.",
    ],
  },
  {
    question: "How do I keep a snake plant's variegated leaves?",
    answer: [
      'Nebraska Extension says to use division rather than leaf cuttings to propagate variegated plants, such as sansevieria, because the non-variegated type is produced from leaf cuttings. Iowa State also says to propagate by division instead to maintain the leaf pattern. Choose "I want to keep its variegated leaf pattern" and the snake plant result shows division only.',
    ],
  },
  {
    question: "What should I do if my spider plant has no plantlets?",
    answer: [
      'Wisconsin Extension says larger spider plants can also be divided, and Nebraska Extension lists division for spider plant. Choose "My spider plant has no plantlets" and the spider plant result shows division.',
    ],
  },
];

const keepReading = [
  { href: "/plant-propagation", label: "Plant propagation" },
  { href: "/leaf-cuttings", label: "Leaf cuttings" },
  { href: "/water-propagation", label: "Water propagation" },
  { href: "/soil-propagation", label: "Soil propagation" },
  { href: "/how-to-divide-houseplants", label: "How to divide houseplants" },
  { href: "/air-layering", label: "Air layering" },
  { href: "/node-vs-internode", label: "Node vs. internode" },
  { href: "/aerial-root-vs-node", label: "Aerial root vs. node" },
  { href: "/petiole-vs-stem-cutting", label: "Petiole vs. stem cutting" },
  { href: "/tools/propagation-water", label: "Propagation water change calculator" },
  { href: "/tools/propagation-light-dli", label: "Propagation light DLI calculator" },
];

const sourceQuotes: Record<SourceId, string> = {
  clemsonPothos:
    '"Stem cuttings can be easily rooted when placed in soil or water, but they should have at least one node to root properly."',
  iowaHouseplants:
    '"Different plants have optimal propagation methods based on factors like physiology, size, and growth habit." "Only propagate from healthy, vigorously growing plants."',
  marylandWater:
    '"Several common houseplants can be propagated from stem cuttings placed in clean, plain tap water. Some good choices are:"',
  iowaStemTip:
    '"Stem cuttings are produced using the tip or section of a stem with leaves and buds on it to produce a new plant."',
  clemsonPhilodendron:
    '"Plants may be propagated at any season from stem cuttings, or by air layering."',
  minnesotaMonstera:
    '"Monstera deliciosa can easily be propagated from stem cuttings, air layering or division as long as each division includes a node (the point where a leaf develops on a stem)." "Water: Monstera cuttings can be rooted in plain water."',
  wisconsinMonstera:
    '"Propagate from stem cuttings from mature plants or by air layering or simple layering any time of the year."',
  iowaHoyas:
    '"Stem cuttings are the most reliable method of propagation for hoyas." "Leaf cuttings will often root, but will not form a vine unless a node is also attached."',
  ncStateHandbook:
    '"Examples of plants that can be propagated by this method include African violet, peperomia, episcia, hoya, and sedum." "If it is a variegated jade, use a stem cutting to ensure you are preserving the genetic material that leads to the variation in leaf color."',
  illinoisPropagation:
    '"Many plants can be propagated by more than one of these methods." "Although some plants such as ivy and philodendron will root easily in water, we do not recommend doing this. Roots that develop in water are often weak and do not adapt as easily to potting mix as those that were formed in rooting media."',
  nebraskaHousePlants:
    '"Use division rather than leaf cuttings to propagate variegated plants, such as sansevieria. The non-variegated type is produced from leaf cuttings." "Some plants are easy to root in water, but perlite or vermiculite generally gives more satisfactory results."',
  iowaSucculents:
    '"Most succulents do not root well in a glass of water."',
  wisconsinSpiderPlant:
    '"Spider plants are extremely easy to propagate by planting the “spiders” or plantlets that succeed the flowers in their own pots."',
  wisconsinJade:
    '"Jade plant is especially easy to propagate from stem or leaf cuttings."',
  ncStateAloe:
    '"Propagation can be done by division."',
  iowaDivision:
    '"Division is a method of propagation where the entire plant is separated into smaller, whole pieces that contain all vegetative parts (leaves, stems, roots, etc.)."',
  ncStateZz:
    '"Propagate by division or leaf cutting."',
  iowaLeafPetiole:
    '"Leaf petiole cuttings work well for species such as African violet, peperomia, and ZZ plant."',
  iowaAfricanViolet:
    '"African violets are easily propagated by leaf cuttings."',
  ncStatePeperomia:
    '"Recommended Propagation Strategy:" Leaf Cutting, Stem Cutting.',
  ncStateColeus:
    '"Cuttings are easily rooted in water or clean potting soil."',
  ncStateSchlumbergera:
    '"They may be propagated by stem or root cuttings."',
  clemsonHolidayCacti:
    '"Holiday cacti are easy to propagate by cuttings, which are taken in May or June."',
  iowaLeafSection:
    '"Leaf section cuttings work well for species such as snake plant (Sansevieria)." "To maintain the leaf pattern, propagate by division instead."',
};

const updatedLabel = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(METHOD_TOOL_DATE));

/** Table row text from the calculator data, so the two never drift apart. */
function tableRow({ methods }: Plant) {
  const [first, ...others] = methods.map(({ kind }) => METHODS[kind].label);
  const otherText = others.join(", ").toLowerCase();
  const inWater = methods.find((method) => method.waterLine);
  return {
    startWith: first,
    others: otherText ? otherText[0].toUpperCase() + otherText.slice(1) : "None",
    water: inWater ? `Yes, ${METHODS[inWater.kind].label.toLowerCase()}` : "No",
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const url = absoluteUrl(toolPath);
  return {
    title: toolMeta.title,
    description: toolMeta.description,
    keywords: toolMeta.keywords,
    alternates: { canonical: url },
    robots: await robotsForEnvironment(),
    openGraph: {
      title: toolMeta.title,
      description: toolMeta.description,
      url,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: toolMeta.title,
      description: toolMeta.description,
    },
  };
}

export default function PropagationMethodCalculatorPage() {
  const faqLd = faqPageJsonLd(
    toolFaqs.map(({ question, answer }) => ({ question, answer: answer.join(" ") })),
  );

  return (
    <>
      <JsonLd
        data={webApplicationJsonLd({
          name: toolMeta.title,
          description: toolMeta.description,
          path: toolPath,
          date: METHOD_TOOL_DATE,
          image: ogImages.toolMethod.path,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: urlMap.hub.label, path: urlMap.hub.path },
          { name: toolMeta.title, path: toolPath },
        ])}
      />
      {faqLd ? <JsonLd data={faqLd} /> : null}
      <header className="article-header">
        <div className="shell">
          <div className="article-header__meta">
            <Link href={urlMap.hub.path}>{urlMap.hub.label}</Link>
            <time dateTime={METHOD_TOOL_DATE}>Updated {updatedLabel}</time>
          </div>
          <h1>Which propagation method should you use for your houseplant?</h1>
          <figure
            className="guide-lead-figure"
            style={
              { "--lead-figure-ratio": leadFigure.width / leadFigure.height } as CSSProperties
            }
          >
            <Image
              src={leadFigure.src}
              alt={leadFigure.alt}
              width={leadFigure.width}
              height={leadFigure.height}
              className="guide-lead-figure__img"
              sizes="(max-width: 800px) 100vw, 720px"
              preload
            />
            <figcaption className="guide-lead-figure__caption">{leadFigure.caption}</figcaption>
          </figure>
          <div className="tldr">
            <p className="tldr__label">Quick answer</p>
            <p>{quickAnswer}</p>
          </div>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <MethodCalculator />

          <h2>How to use this tool</h2>
          <ol>
            {howToUse.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p>Only propagate from healthy, vigorously growing plants (Iowa State).</p>

          <h2>Propagation methods for 16 houseplants</h2>
          <p>
            Many plants can be propagated by more than one of these methods (Illinois Extension). The first method in each row is a starting point, and the other methods follow it.
          </p>
          <div className="prose-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Plant</th>
                  <th scope="col">Start with</th>
                  <th scope="col">Other methods</th>
                  <th scope="col">Water rooting listed</th>
                  <th scope="col">Guide</th>
                </tr>
              </thead>
              <tbody>
                {PLANTS.map((plant) => {
                  const row = tableRow(plant);
                  return (
                    <tr key={plant.id}>
                      <td>
                        {plant.name} ({plant.scientific})
                      </td>
                      <td>{row.startWith}</td>
                      <td>{row.others}</td>
                      <td>{row.water}</td>
                      <td>
                        <Link href={plant.guide}>{plant.name}</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {afterTable.map((text) => (
            <p key={text}>
              <InlineLinks text={text} />
            </p>
          ))}

          <figure className="guide-hero-figure">
            <Image
              src="/images/propagation-method-calculator.jpg"
              alt={ogImages.toolMethod.alt}
              width={1600}
              height={1000}
              className="guide-hero-figure__img"
              sizes="(max-width: 800px) 100vw, 640px"
            />
          </figure>

          <h2>How the tool chooses a method</h2>
          <p>
            Each plant has a set order of methods, and the first one is where the result starts. That order is our choice for this page. It isn&apos;t a ranking or a success rate from the universities.
          </p>
          <ol>
            {howItChooses.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <h2>Water or potting mix?</h2>
          {waterOrMix.map((text) => (
            <p key={text}>
              <InlineLinks text={text} />
            </p>
          ))}

          <h2>People also ask</h2>
          {toolFaqs.map(({ question, answer }) => (
            <Fragment key={question}>
              <h3>{question}</h3>
              {answer.map((text) => (
                <p key={text}>
                  <InlineLinks text={text} />
                </p>
              ))}
            </Fragment>
          ))}

          <h2>Keep reading</h2>
          <ul>
            {keepReading.map(({ href, label }) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>

          <h2>Sources</h2>
          <p>Each quote is copied from the saved source.</p>
          <ul>
            {(Object.keys(SOURCES) as SourceId[]).map((id) => (
              <li key={id}>
                <a href={SOURCES[id].url} rel="noopener noreferrer">
                  {SOURCES[id].title}
                </a>
                , {SOURCES[id].publisher}. {sourceQuotes[id]}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
