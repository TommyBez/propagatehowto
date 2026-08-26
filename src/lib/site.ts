export const siteConfig = {
  name: "Propagate How-To",
  shortName: "Propagate How-To",
  description:
    "Indoor houseplant propagation field guides with concrete DIY numbers—water and soil cuttings, division, pups, leaf cuttings, node cuttings, and air layering.",
  url: "https://propagatehowto.com",
  locale: "en_US",
  language: "en-US",
  author: {
    name: "Propagate How-To editors",
    url: "https://propagatehowto.com/about",
  },
  organization: {
    name: "Propagate How-To",
    url: "https://propagatehowto.com",
    logo: "https://propagatehowto.com/og.png",
    email: "hello@propagatehowto.com",
    sameAs: ["https://github.com/TommyBez/propagatehowto"],
  },
} as const;

export const clusters = [
  {
    slug: "water",
    label: "Water",
    description: "Jar cuttings and water-root timelines for indoor vines and tips.",
  },
  {
    slug: "soil",
    label: "Soil",
    description: "Direct-to-mix cuttings, pots, and drainage ratios.",
  },
  {
    slug: "leaves",
    label: "Leaves",
    description: "Leaf sections and leaf trays for snake plants and succulents.",
  },
  {
    slug: "division",
    label: "Division",
    description: "Pups, offsets, and rhizome splits.",
  },
  {
    slug: "air-layering",
    label: "Air layering",
    description: "Root a stem while it stays attached to the mother plant.",
  },
  {
    slug: "species",
    label: "Species",
    description: "Plant-by-plant indoor propagation playbooks.",
  },
] as const;

export type ClusterSlug = (typeof clusters)[number]["slug"];

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalized === "/" ? "" : normalized}`;
}

export function isPreviewDeployment() {
  if (process.env.VERCEL_ENV === "preview") return true;
  if (process.env.NEXT_PUBLIC_SITE_ENV === "preview") return true;
  if (process.env.VERCEL_ENV === "production") return false;
  // Local and unknown hosts are treated as non-production previews for indexing.
  if (process.env.NODE_ENV !== "production") return true;
  return false;
}

export function robotsForEnvironment() {
  if (isPreviewDeployment()) {
    return {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    } as const;
  }
  return {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  } as const;
}
