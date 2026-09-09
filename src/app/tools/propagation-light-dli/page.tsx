import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, robotsForEnvironment, urlMap } from "@/lib/site";
import { DliCalculator } from "./dli-calculator";

const toolPath = urlMap.tools.dli;

const toolMeta = {
  title: "Propagation light calculator (DLI)",
  description:
    "Enter PPFD and lamp-on hours. Get daily light integral (DLI) for indoor cuttings and seedlings, then see how it compares to Virginia Tech and Iowa State ranges.",
} as const;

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
  return (
    <>
      <header className="page-hero">
        <div className="shell">
          <h1>How much light do your cuttings get in a day?</h1>
          <p>
            Daily light integral (DLI) is the total usable light your cuttings or seedlings get in
            one day. If you know PPFD at the leaf (from a meter or a manufacturer chart) and how
            many hours the lamp runs, this tool does the math.
          </p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <p>
            DLI = PPFD × hours × 0.0036. Enter PPFD in µmol·m⁻²·s⁻¹. The answer is in
            mol·m⁻²·d⁻¹. Example from Virginia Tech: 200 µmol·m⁻²·s⁻¹ for 16 hours is about 12
            mol·m⁻²·d⁻¹.
          </p>

          <DliCalculator />

          <h2>What the number means</h2>
          <p>Compare your result to these extension ranges:</p>
          <ul>
            <li>
              Virginia Tech (SPES-720): about 5 to 10 mol·m⁻²·d⁻¹ for seedlings and for cuttings.
            </li>
            <li>
              Iowa State medium: 6 to 10 mol·m⁻²·d⁻¹ for vegetative cuttings (and for starting
              seedlings on the high side of that band).
            </li>
            <li>
              Iowa State high: 12 to 16 mol·m⁻²·d⁻¹, with some seedling starts on the low side of
              that band.
            </li>
          </ul>
          <p>
            These are published bands for crop examples, not a single perfect number for every jar.
          </p>

          <h2>How far to hang the light</h2>
          <p>
            PPFD falls off as you raise the fixture. Fluorescent and LED distance notes from Iowa
            State, plus tighter seedling gaps from UMN, Clemson, and Wisconsin, are on{" "}
            <Link href="/best-grow-lights-indoor-propagation">
              best grow lights for indoor propagation
            </Link>
            . Use that page for inches. Use this tool once you have a PPFD reading.
          </p>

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
          </ul>
        </div>
      </div>
    </>
  );
}
