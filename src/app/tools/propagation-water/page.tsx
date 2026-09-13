import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { absoluteUrl, robotsForEnvironment, urlMap } from "@/lib/site";
import { WaterChangeCalculator } from "./water-change-calculator";

const toolPath = urlMap.tools.water;

const toolMeta = {
  title: "Propagation water change calculator",
  description:
    "Enter days since the last jar change and how the water looks. Get Change now, Change today, or On track for indoor cuttings, with Iowa State, UMD, Illinois, and UMN notes left attributed.",
} as const;

const toolFaqs = [
  {
    question: "How often should I change the water?",
    answer:
      "About once or twice per week on Iowa State’s stem-tip protocol. UMD Maryland Grows: at least twice a week, or when the water starts to look cloudy. Montana State: weekly. Illinois Good Growing and UMN: refresh or change when cloudy. Mobot: add fresh water as needed until rooted. Use the Iowa State band as the default, and change early when the jar clouds.",
  },
  {
    question: "What does cloudy water mean?",
    answer:
      "UMD: change when water starts to look cloudy; bacterial growth in the water can lead to rotting. Illinois Good Growing: refresh when it starts to get cloudy. UMN Extension (Monstera): change when it becomes cloudy. Cloudiness is a change-now signal, not a reason to wait for the next planned day.",
  },
  {
    question: "Can cuttings live in water forever?",
    answer:
      "Missouri Botanical Garden’s water guide notes many rooted cuttings can sit in water for extended periods. Iowa State, UMD, and NCSU Wayne County treat water mainly as a rooting step, then potting (Iowa State: pot near about 1 inch of roots; NCSU: pot once some roots form so water roots do not sit until they rot). Those pages do not print a fertilized forever-jar care recipe.",
  },
  {
    question: "When should I pot a water cutting?",
    answer:
      "Iowa State stem-tip: transplant when roots are about 1 inch long. Mobot: often 1 to 2 inches or longer. NCSU Wayne County: remove from water once some roots develop and pot up. After potting, Iowa State: water-formed roots are coarser and may show transplant stress until they adapt.",
  },
  {
    question: "Is a dirty jar the same problem as low light?",
    answer:
      "No. Cloudy or overdue water is a hygiene problem (UMD cloudy / bacterial note; Iowa State weekly cadence). Cuttings that stall or rot in a still-clear jar may be light-limited. Iowa State: too little bright indirect light slows root formation; cuttings may rot or dry before roots form. Use this calculator for the jar. Use the [DLI calculator](/tools/propagation-light-dli) and [grow lights](/best-grow-lights-indoor-propagation) for light.",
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

export default function PropagationWaterPage() {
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
          <h1>When should you change the water in the jar?</h1>
          <p>
            Cuttings stall in a jar when the water goes cloudy or sits too long, or when leaves rot
            underwater. Iowa State: change water about one to two times each week, and never let
            roots dry in air. UMD Maryland Grows: change at least twice a week, or when the water
            starts to look cloudy; bacterial growth can lead to rotting. This calculator turns those
            notes into a next step. Full jar steps and warning signs live on{" "}
            <Link href="/water-propagation">water propagation</Link>.
          </p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <h2>How to use</h2>
          <ol>
            <li>
              Count whole days since you last emptied and refilled the jar (not just topped it up).
            </li>
            <li>
              Pick how the water looks right now: clear, starting to look cloudy, or clearly cloudy.
            </li>
            <li>
              Check the boxes only if they are true today: leaves sitting in the water, or a stem
              that feels soft, mushy, or collapsing.
            </li>
            <li>
              Read the result band and the short “why.” Then follow the links if you need the full
              method or light help.
            </li>
          </ol>
          <p>
            This tool does not measure bacteria, smell, or slime. Opened extension pages use cloudy
            water and calendar cadence as the practical triggers.
          </p>

          <WaterChangeCalculator />

          <h2>Published water-change notes</h2>
          <div className="prose-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Source</th>
                  <th scope="col">Cadence</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Iowa State stem-tip cuttings</td>
                  <td>About 1–2 times each week; keep roots underwater</td>
                </tr>
                <tr>
                  <td>UMD Maryland Grows</td>
                  <td>At least twice a week, or when water starts to look cloudy</td>
                </tr>
                <tr>
                  <td>Illinois Good Growing (2025)</td>
                  <td>Refresh when water starts to get cloudy</td>
                </tr>
                <tr>
                  <td>UMN Extension (Monstera water method)</td>
                  <td>Change when water becomes cloudy</td>
                </tr>
                <tr>
                  <td>Montana State Extension (Cloning at Home)</td>
                  <td>Weekly; no fertilizer in the jar</td>
                </tr>
                <tr>
                  <td>Missouri Botanical Garden water guide</td>
                  <td>Add fresh water as needed until rooted (no fixed weekly count)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Use Iowa State’s 1–2× per week band as the default rhythm. Move sooner when
            cloudy-water triggers fire (UMD, Illinois, UMN).
          </p>

          <p>
            If the jar looks fine but cuttings still stall or rot, light may be the limit. Iowa
            State: too little bright indirect light slows rooting; cuttings may rot or dry before
            roots form. Check daily light with the{" "}
            <Link href="/tools/propagation-light-dli">propagation light DLI calculator</Link>.
            Fixture distance:{" "}
            <Link href="/best-grow-lights-indoor-propagation">
              best grow lights for indoor propagation
            </Link>
            .
          </p>

          <h2>People also ask</h2>
          <h3>How often should I change the water?</h3>
          <p>{toolFaqs[0].answer}</p>
          <h3>What does cloudy water mean?</h3>
          <p>{toolFaqs[1].answer}</p>
          <h3>Can cuttings live in water forever?</h3>
          <p>{toolFaqs[2].answer}</p>
          <h3>When should I pot a water cutting?</h3>
          <p>{toolFaqs[3].answer}</p>
          <h3>Is a dirty jar the same problem as low light?</h3>
          <p>
            No. Cloudy or overdue water is a hygiene problem (UMD cloudy / bacterial note; Iowa
            State weekly cadence). Cuttings that stall or rot in a still-clear jar may be
            light-limited. Iowa State: too little bright indirect light slows root formation;
            cuttings may rot or dry before roots form. Use this calculator for the jar. Use the{" "}
            <Link href="/tools/propagation-light-dli">DLI calculator</Link> and{" "}
            <Link href="/best-grow-lights-indoor-propagation">grow lights</Link> for light.
          </p>

          <h2>Keep reading</h2>
          <ul>
            <li>
              <Link href="/water-propagation">Water propagation</Link> (jar method + cadence and
              warning signs)
            </li>
            <li>
              <Link href="/soil-propagation">Soil propagation</Link>
            </li>
            <li>
              <Link href="/tools/propagation-light-dli">Propagation light DLI calculator</Link>
            </li>
            <li>
              <Link href="/best-grow-lights-indoor-propagation">
                Best grow lights for indoor propagation
              </Link>
            </li>
            <li>
              <Link href="/plant-propagation">Plant propagation</Link>
            </li>
            <li>
              <Link href="/how-to-propagate-pothos">How to propagate pothos</Link> (optional easy
              water demo)
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
