import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, robotsForEnvironment, urlMap } from "@/lib/site";
import { DliCalculator } from "./dli-calculator";

const toolPath = urlMap.tools.dli;

const toolMeta = {
  title: "Propagation light DLI calculator",
  description:
    "Turn a PPFD reading and lamp-on hours into daily light integral (DLI) for indoor cuttings and seedlings. Formula and bands from Virginia Tech and Iowa State as cited on the grow-lights guide.",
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
          <h1>Propagation light DLI calculator</h1>
          <p>
            Daily light integral is the day’s total photosynthetic light. If you have PPFD at the
            cutting or seedling—from a meter or a manufacturer chart—and the hours the lamp is on,
            this page does the arithmetic already cited on the grow-lights guide.
          </p>
        </div>
      </header>
      <div className="shell prose-page">
        <div className="measure">
          <p>
            DLI = PPFD × hours × 0.0036. PPFD is in µmol·m⁻²·s⁻¹. The result is in mol·m⁻²·d⁻¹.
            Virginia Tech’s example: 200 µmol·m⁻²·s⁻¹ for 16 hours is about 12 mol·m⁻²·d⁻¹.
          </p>

          <DliCalculator />

          <h2>What the number means</h2>
          <p>
            The calculator does not invent a single best PPFD for cuttings. It only multiplies the
            figures you enter and sets them next to attributed DLI bands.
          </p>
          <ul>
            <li>
              Virginia Tech (SPES-720): seedlings about 5 to 10 and cuttings about 5 to 10
              mol·m⁻²·d⁻¹ among example crop ranges.
            </li>
            <li>
              Iowa State medium band: 6 to 10 mol·m⁻²·d⁻¹ for vegetative cuttings, and starting
              seedlings on the high side of that band.
            </li>
          </ul>
          <p>
            Iowa State also lists a high band of 12 to 16 for some seedling starts on the low side of
            that range. Those are bands, not a precision target for every jar on a shelf.
          </p>

          <h2>LED vs fluorescent distance</h2>
          <p>
            Distance changes how much PPFD reaches the cutting. Iowa State’s fluorescent versus LED
            distance notes—and the tighter seedling gaps from UMN, Clemson, and Wisconsin—live on{" "}
            <Link href="/best-grow-lights-indoor-propagation">
              best grow lights for indoor propagation
            </Link>
            . This tool does not turn fixture type or inches into a PPFD number.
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
