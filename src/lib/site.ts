export const siteConfig = {
  name: "Propagate How-To",
  shortName: "Propagate How-To",
  description:
    "Indoor plant propagation field guides—species how-tos, water propagation, and air layering with concrete DIY numbers.",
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
    logo: "https://propagatehowto.com/og.jpg",
    email: "hello@propagatehowto.com",
    sameAs: ["https://github.com/TommyBez/propagatehowto"],
  },
  hubPath: "/plant-propagation",
} as const;

/** Search Counsel allowlist — do not invent extra indexable content URLs. */
export const urlMap = {
  hub: {
    path: "/plant-propagation",
    title: "Plant Propagation",
    description:
      "Indoor plant propagation hub: methods (water, air layering) and species indexes for common houseplants.",
  },
  species: [
    "how-to-propagate-avocado-seed",
    "how-to-propagate-pothos",
    "how-to-propagate-snake-plant",
    "how-to-propagate-monstera",
    "how-to-propagate-spider-plant",
    "how-to-propagate-succulents",
    "how-to-propagate-zz-plant",
    "how-to-propagate-fiddle-leaf-fig",
    "how-to-propagate-philodendron",
  ],
  methods: ["air-layering", "water-propagation"],
} as const;

export type PostSection = "species" | "method" | "seed";

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalized === "/" ? "" : normalized}`;
}

export function isPreviewDeployment() {
  if (process.env.VERCEL_ENV === "preview") return true;
  if (process.env.NEXT_PUBLIC_SITE_ENV === "preview") return true;
  if (process.env.VERCEL_ENV === "production") return false;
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

export function isAllowedContentSlug(slug: string) {
  return (
    (urlMap.species as readonly string[]).includes(slug) ||
    (urlMap.methods as readonly string[]).includes(slug)
  );
}
