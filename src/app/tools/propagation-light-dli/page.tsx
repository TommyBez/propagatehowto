import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { absoluteUrl, robotsForEnvironment, urlMap } from "@/lib/site";
import { DliCalculator } from "./dli-calculator";

const toolPath = urlMap.tools.dli;

const toolMeta = {
  title: "Propagation light calculator (DLI)",
  description:
    "Enter PPFD and lamp-on hours to get the daily light integral (DLI) for indoor cuttings and seedlings, then compare it with published ranges.",
} as const;

const toolFaqs = [
  {
    question: "What is DLI?",
    answer:
      "Daily light integral is the total usable light your cuttings or seedlings get in one day. Virginia Tech (SPES-720) and Iowa State prefer plant units such as PPFD and DLI. Eyes are a poor judge of plant light (Virginia Tech). This tool uses DLI = PPFD × hours × 0.0036.",
  },
  {
    question: "How do I measure PPFD without guessing from the fixture?",
    answer:
      "Measure at the leaf with a quantum or PAR meter, or use a manufacturer PPFD chart for that fixture at a stated height. Iowa State: measure at foliage level; smartphone apps can be adequate for home gardeners if calibrated for the lamp type. Use a measured or charted µmol number. Do not guess from fixture type or hanging inches.",
  },
  {
    question: "What DLI should cuttings and seedlings sit in?",
    answer:
      "Virginia Tech (SPES-720): about 5 to 10 mol·m⁻²·d⁻¹ for cuttings and for seedlings. Iowa State medium: 6 to 10 for vegetative cuttings, with starting seedlings on the high side of that band. Iowa State high: 12 to 16, with some seedling starts on the low side. Those are published crop examples, not one perfect number for every jar.",
  },
  {
    question: "Do water jars and soil pots need different light?",
    answer:
      "Neither Iowa State nor Virginia Tech gives a separate PPFD for water jars. Use the same formula once you have a reading at the leaf. Iowa State stem-tip cuttings want 4 to 6 hours of bright indirect light whether you root in media or water. Too little light slows rooting; too much can burn foliage. Method steps live on water propagation and soil propagation.",
  },
  {
    question: "How many hours should the lamp run?",
    answer:
      "This tool needs your hours to compute DLI. University of Minnesota: 12 to 16 hours and a dark period; do not leave lights on continuously. Iowa State home range is about 10 to 16 hours, often 12 to 14. Fixture distance and hour tables live on best grow lights for indoor propagation.",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const url = absoluteUrl(toolPath);
  return {
    title: toolMeta.title,
    description: toolMeta.description,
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

export default function PropagationLightDliPage() {
  const faqLd = faqPageJsonLd([...toolFaqs]);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Plant propagation", path: urlMap.hub.path },
          { name: toolMeta.title, path: toolPath },
        ])}
      />
      {faqLd ? <JsonLd data={faqLd} /> : null}
      <header className="page-hero">
        <div className="shell">
          <h1>How much light do your cuttings get in a day?</h1>
          <p>
            Cuttings stall in dim rooms because they get too little usable light over the day, not
            because the fixture looks bright to your eyes. Iowa State: light is often the most
            limiting indoor factor. University of Minnesota: lack of light is a major cause of
            elongated, skinny stems; a windowsill is often a poor seed-start site. Virginia Tech
            (SPES-720): eyes are poor judges of plant light; prefer PPFD and daily light integral
            (DLI).
          </p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <h2>How to measure PPFD</h2>
          <p>Options from Iowa State and Virginia Tech notes:</p>
          <ul>
            <li>
              A quantum or PAR meter at cutting or seedling height. Iowa State: measure at foliage
              level.
            </li>
            <li>A manufacturer PPFD chart for that fixture at a stated distance.</li>
            <li>
              A smartphone app if it is calibrated for the lamp type (Iowa State: adequate for many
              home gardeners when calibrated).
            </li>
          </ul>
          <p>
            Do not guess a µmol number from fixture type or hanging inches. Fluorescent and LED
            distance notes from Iowa State, plus tighter seedling
            gaps from UMN, Clemson, and Wisconsin, live on{" "}
            <Link href="/best-grow-lights-indoor-propagation">
              best grow lights for indoor propagation
            </Link>
            . Use that page for inches. Type a measured or charted PPFD here.
          </p>

          <h2>How the calculation works</h2>
          <p>
            Daily light integral (DLI) is the total usable light your cuttings or seedlings get in
            one day. DLI = PPFD × hours × 0.0036. Enter PPFD in µmol·m⁻²·s⁻¹. The answer is in
            mol·m⁻²·d⁻¹.
          </p>
          <p>
            PPFD is a rate per second. Virginia Tech’s DLI guide multiplies by 3,600 to turn
            seconds into hours, and a mole is 1,000,000 micromoles, so the two steps together give
            the 0.0036 factor. Iowa State Extension prints the same formula.
          </p>
          <p>
            The reading has to come from where the leaves are: the top of the canopy in Virginia
            Tech’s words, the foliage level in Iowa State’s. In Virginia Tech’s example, 200
            µmol·m⁻²·s⁻¹ for 16 hours gives a DLI of about 12 mol·m⁻²·d⁻¹.
          </p>
          <p>
            The formula also runs backward. If you know the DLI you want and how long the lamp
            runs, Iowa State’s version gives the PPFD to aim for: PPFD = DLI ÷ (hours × 0.0036).
            This calculator only goes forward, so do that division by hand.
          </p>

          <h2>How to use this calculator</h2>
          <ol>
            <li>
              Measure PPFD at leaf height with a quantum or PAR meter, a smartphone app calibrated
              for your lamp type, or the fixture’s PPFD chart at your hanging height.
            </li>
            <li>Enter that PPFD and the hours the lamp is on each day.</li>
            <li>
              Read your DLI and the note under it, which compares the number with the cutting and
              seedling ranges below.
            </li>
            <li>
              If the number is low, move the light closer and measure again, or add lamp hours.
              Iowa State’s home range runs from as little as 10 to no more than 16 hours a day.
              Keep a dark period each night, as University of Minnesota Extension advises.
            </li>
          </ol>

          <DliCalculator />

          <h2>What the number means</h2>
          <p>
            Compare your result to these published bands. They are crop examples, not a single
            perfect number for every jar.
          </p>
          <div className="prose-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Source</th>
                  <th scope="col">DLI (mol·m⁻²·d⁻¹)</th>
                  <th scope="col">Named use</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Virginia Tech (SPES-720)</td>
                  <td>5 to 10</td>
                  <td>Seedlings and cuttings</td>
                </tr>
                <tr>
                  <td>Iowa State medium</td>
                  <td>6 to 10</td>
                  <td>
                    Vegetative cuttings; starting seedlings on the high side of this band
                  </td>
                </tr>
                <tr>
                  <td>Iowa State high</td>
                  <td>12 to 16</td>
                  <td>Some seedling starts on the low side of this band</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Iowa State also prints a low band (3 to 6, foliage houseplants) and a very high band (18
            to 30, many fruiting crops). Those are not the cutting and seedling targets this tool
            highlights. The calculator note under your result uses the Virginia Tech 5 to 10 band
            and the Iowa State medium and high cutting/seedling rows above.
          </p>

          <h2>Water jars and soil pots use the same light math</h2>
          <p>
            A water jar and a pot of mix use the same formula. Neither Iowa State nor Virginia Tech
            gives a separate PPFD for jars, so once you have a reading at the leaf, the math is
            identical.
            Iowa State stem-tip cuttings: 4 to 6 hours of bright, indirect light; too little light
            slows root formation and cuttings may rot or dry before roots form; too much can burn
            foliage, especially under a bag or dome. Air about 65°F to 75°F on that page.
          </p>
          <p>
            Jar steps live on <Link href="/water-propagation">water propagation</Link>. Stick-in-mix
            steps live on <Link href="/soil-propagation">soil propagation</Link>. This tool only
            converts the light you measured. If the jar water itself looks wrong, check it with the{" "}
            <Link href="/tools/propagation-water">water change calculator</Link>.
          </p>

          <h2>When a window is not enough</h2>
          <p>
            PPFD falls off as you raise the fixture. Use{" "}
            <Link href="/best-grow-lights-indoor-propagation">
              best grow lights for indoor propagation
            </Link>{" "}
            for hang height and hours from university sources, then come back here with a PPFD reading. Species
            recipes live on <Link href="/plant-propagation">plant propagation</Link>.
          </p>

          <h2>People also ask</h2>
          <h3>What is DLI?</h3>
          <p>{toolFaqs[0].answer}</p>
          <h3>How do I measure PPFD without guessing from the fixture?</h3>
          <p>{toolFaqs[1].answer}</p>
          <h3>What DLI should cuttings and seedlings sit in?</h3>
          <p>{toolFaqs[2].answer}</p>
          <h3>Do water jars and soil pots need different light?</h3>
          <p>
            Neither Iowa State nor Virginia Tech gives a separate PPFD for water jars.
            Use the same formula once you have a reading at the leaf. Iowa State stem-tip cuttings
            want 4 to 6 hours of bright indirect light whether you root in media or water. Too
            little light slows rooting; too much can burn foliage. Method steps live on{" "}
            <Link href="/water-propagation">water propagation</Link> and{" "}
            <Link href="/soil-propagation">soil propagation</Link>.
          </p>
          <h3>How many hours should the lamp run?</h3>
          <p>
            This tool needs your hours to compute DLI. University of Minnesota: 12 to 16 hours and
            a dark period; do not leave lights on continuously. Iowa State home range is about 10 to
            16 hours, often 12 to 14. Fixture distance and hour tables live on{" "}
            <Link href="/best-grow-lights-indoor-propagation">
              best grow lights for indoor propagation
            </Link>
            .
          </p>

          <h2>Sources</h2>
          <ul>
            <li>
              <a href="https://pubs.ext.vt.edu/SPES/spes-720/spes-720.html" rel="noopener noreferrer">Calculating and Using Daily Light Integral (DLI): An Introductory Guide</a>
              , Virginia Cooperative Extension SPES-720 (Stallknecht, 2025)
            </li>
            <li>
              <a href="https://yardandgarden.extension.iastate.edu/how-to/growing-indoor-plants-under-supplemental-lights/important-considerations-providing-supplemental-light-indoor-plants" rel="noopener noreferrer">Important Considerations for Providing Supplemental Light to Indoor Plants</a>
              , Iowa State University Extension
            </li>
            <li>
              <a href="https://yardandgarden.extension.iastate.edu/how-to/how-determine-how-much-supplemental-light-provide-indoor-plants" rel="noopener noreferrer">How to Determine How Much Supplemental Light to Provide for Indoor Plants</a>
              , Iowa State University Extension
            </li>
            <li>
              <a href="https://yardandgarden.extension.iastate.edu/how-to/how-propagate-houseplants-stem-tip-cuttings" rel="noopener noreferrer">How to Propagate Houseplants by Stem Tip Cuttings</a>
              , Iowa State University Extension
            </li>
            <li>
              <a href="https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/starting-seeds-indoors" rel="noopener noreferrer">Starting seeds indoors</a>
              , University of Minnesota Extension
            </li>
          </ul>

          <h2>Cite this tool</h2>
          <p>
            Propagate How-To. “Propagation light calculator (DLI).”
            https://www.propagatehowto.com/tools/propagation-light-dli. Formula and ranges from
            Virginia Tech (SPES-720) and Iowa State University Extension.
          </p>
          <pre>
            <code>{`<a href="https://www.propagatehowto.com/tools/propagation-light-dli">Propagation light calculator (DLI)</a>`}</code>
          </pre>

          <h2>Keep reading</h2>
          <ul>
            <li>
              <Link href="/best-grow-lights-indoor-propagation">
                Best grow lights for indoor plant propagation
              </Link>
            </li>
            <li>
              <Link href="/plant-propagation">Plant propagation</Link>
            </li>
            <li>
              <Link href="/water-propagation">Water propagation</Link>
            </li>
            <li>
              <Link href="/soil-propagation">Soil propagation</Link>
            </li>
            <li>
              <Link href="/air-layering">Air layering</Link>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
