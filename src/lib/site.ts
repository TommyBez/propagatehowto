export const siteConfig = {
  name: "Propagate How-To",
  shortName: "Propagate How-To",
  description:
    "Indoor houseplant propagation field guides with concrete DIY numbers—water and soil cuttings, division, pups, leaf cuttings, node cuttings, and air layering.",
  url: "https://propagatehowto.com",
  locale: "en_US",
  language: "en-US",
  author: {
    name: "Propagate How-To Editors",
    url: "https://propagatehowto.com/about",
  },
  organization: {
    name: "Propagate How-To",
    url: "https://propagatehowto.com",
    logo: "https://propagatehowto.com/og.png",
    email: "hello@propagatehowto.com",
  },
} as const;

export const clusters = [
  { slug: "water", label: "Water", description: "Jar cuttings and water-root timelines" },
  { slug: "soil", label: "Soil", description: "Direct-to-mix methods and potting sizes" },
  { slug: "leaves", label: "Leaves", description: "Leaf cuttings for snake plants and succulents" },
  { slug: "division", label: "Division", description: "Splits, pups, and rhizome sections" },
  { slug: "air-layering", label: "Air layering", description: "Root a stem while it stays on the plant" },
  { slug: "species", label: "Species", description: "Plant-by-plant propagation playbooks" },
] as const;

export type ClusterSlug = (typeof clusters)[number]["slug"];

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalized === "/" ? "" : normalized}`;
}
