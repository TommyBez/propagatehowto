/** Public origin — www is canonical; Vercel 308s apex → www. */
const SITE_URL = "https://www.propagatehowto.com" as const;

export const siteConfig = {
  name: "Propagate How-To",
  shortName: "Propagate How-To",
  description:
    "Indoor plant propagation guides: species how-tos, water and soil propagation, and air layering with concrete DIY numbers.",
  url: SITE_URL,
  locale: "en_US",
  language: "en-US",
  author: {
    name: "Propagate How-To editors",
    url: `${SITE_URL}/about`,
  },
  organization: {
    name: "Propagate How-To",
    url: SITE_URL,
    logo: `${SITE_URL}/og.jpg`,
    email: "hello@propagatehowto.com",
    sameAs: ["https://github.com/TommyBez/propagatehowto"],
  },
  hubPath: "/plant-propagation",
} as const;

/** Search Counsel allowlist — do not invent extra indexable content URLs. */
export const urlMap = {
  hub: {
    path: "/plant-propagation",
    /** Visible link label for the hub (footer, article meta, Keep reading, breadcrumb). Never "hub". */
    label: "Plant propagation",
    title: "Indoor Plant Propagation",
    description:
      "Indoor plant propagation methods and species guides: when to start with water, soil, or air layering versus a named plant, a short water vs soil vs air-layering chooser, light stall fixes, and starter links for pothos, philodendron, monstera, spider plant, snake plant, ZZ, fiddle leaf fig, and succulents. Overview facts from Iowa State, UNL, Illinois, Clemson, and NCSU Wayne County.",
  },
  species: [
    "how-to-propagate-avocado-seed",
    "how-to-propagate-pothos",
    "how-to-propagate-snake-plant",
    "how-to-propagate-monstera",
    "how-to-propagate-spider-plant",
    "how-to-propagate-succulents",
    "how-to-propagate-christmas-cactus",
    "how-to-propagate-aloe",
    "how-to-propagate-zz-plant",
    "how-to-propagate-fiddle-leaf-fig",
    "how-to-propagate-philodendron",
    "how-to-propagate-money-tree",
    "how-to-propagate-rubber-plant",
    "how-to-propagate-prayer-plant",
    "how-to-propagate-orchid",
    "how-to-propagate-african-violet",
    "how-to-propagate-begonia",
    "how-to-propagate-string-of-pearls",
    "how-to-propagate-chinese-money-plant",
    "how-to-propagate-string-of-hearts",
    "how-to-propagate-jade-plant",
    "how-to-propagate-hoya",
    "how-to-propagate-peace-lily",
    "how-to-propagate-peperomia",
    "how-to-propagate-tradescantia",
    "how-to-propagate-dracaena",
    "how-to-propagate-umbrella-plant",
    "how-to-propagate-bird-of-paradise",
    "how-to-propagate-english-ivy",
    "how-to-propagate-geranium",
    "how-to-propagate-coleus",
    "how-to-propagate-dieffenbachia",
    "how-to-propagate-ponytail-palm",
    "how-to-propagate-croton",
    "how-to-propagate-anthurium",
    "how-to-propagate-chinese-evergreen",
    "how-to-propagate-syngonium",
    "how-to-propagate-asparagus-fern",
    "how-to-propagate-staghorn-fern",
    "how-to-propagate-alocasia",
    "how-to-propagate-polka-dot-plant",
    "how-to-propagate-swedish-ivy",
    "how-to-propagate-boston-fern",
    "how-to-propagate-fittonia",
    "how-to-propagate-caladium",
    "how-to-propagate-parlor-palm",
    "how-to-propagate-oxalis",
    "how-to-propagate-string-of-bananas",
    "how-to-propagate-string-of-turtles",
    "how-to-propagate-goldfish-plant",
    "how-to-propagate-burros-tail",
    "how-to-propagate-yucca",
    "how-to-propagate-string-of-dolphins",
    "how-to-propagate-purple-passion-plant",
    "how-to-propagate-lipstick-plant",
    "how-to-propagate-monstera-adansonii",
    "how-to-propagate-mini-monstera",
    "how-to-propagate-haworthia",
    "how-to-propagate-sago-palm",
    "how-to-propagate-cast-iron-plant",
    "how-to-propagate-areca-palm",
    "how-to-propagate-satin-pothos",
  ],
  methods: [
    "air-layering",
    "how-to-divide-houseplants",
    "soil-propagation",
    "water-propagation",
  ],
  guides: [
    "best-grow-lights-indoor-propagation",
    "easiest-plants-to-propagate",
    "rooting-hormone",
    "what-is-a-node-on-a-plant",
    "node-vs-internode",
    "aerial-root-vs-node",
    "petiole-vs-stem-cutting",
    "plant-anatomy-diagrams",
    "leaf-cuttings",
    "how-to-propagate-ferns",
  ],
  tools: {
    dli: "/tools/propagation-light-dli",
    water: "/tools/propagation-water",
    method: "/tools/propagation-method-calculator",
  },
} as const;

/** Non-post extras editors can list in `relatedTools` or as urlMap-aware `related` refs. */
export const toolRegistry = {
  dli: {
    href: urlMap.tools.dli,
    label: "Propagation light calculator (DLI)",
  },
  water: {
    href: urlMap.tools.water,
    label: "Propagation water change calculator",
  },
  method: {
    href: urlMap.tools.method,
    label: "Propagation method calculator",
  },
} as const;

export type ToolKey = keyof typeof toolRegistry;

export function isToolKey(value: string): value is ToolKey {
  return Object.prototype.hasOwnProperty.call(toolRegistry, value);
}

/** Resolve a tool key (`dli`, `water`, `method`) or a tool path (`/tools/propagation-light-dli`). */
export function resolveToolRef(ref: string) {
  const trimmed = ref.trim();
  if (isToolKey(trimmed)) return toolRegistry[trimmed];
  const href = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return Object.values(toolRegistry).find((tool) => tool.href === href);
}

export type PostSection = "species" | "method" | "seed" | "guide";

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalized === "/" ? "" : normalized}`;
}

export function canonicalHostname() {
  return new URL(siteConfig.url).hostname.toLowerCase();
}

function normalizeHost(host: string | null | undefined) {
  const raw = (host ?? "").toLowerCase().split(",")[0]?.trim() ?? "";
  return raw.split(":")[0] ?? "";
}

/** Strip leading www. so apex and www match the same production domain. */
function apexHostname(hostname: string) {
  return hostname.replace(/^www\./, "");
}

/**
 * Factory rule: Vercel preview / *.vercel.app / missing custom domain → noindex
 * until the real domain (www.propagatehowto.com) is the request host.
 * Apex and www both count as production (Vercel 308 apex → www).
 *
 * Canonical URLs always stay on https://www.propagatehowto.com (see absoluteUrl).
 */
export function shouldNoIndexHost(host?: string | null) {
  if (process.env.VERCEL_ENV === "preview") return true;
  if (process.env.NEXT_PUBLIC_SITE_ENV === "preview") return true;

  const h = normalizeHost(host);
  const canonicalApex = apexHostname(canonicalHostname());

  if (h && apexHostname(h) === canonicalApex) return false;

  if (h.endsWith(".vercel.app")) return true;

  // Request host unknown (build / edge without Host): treat missing custom
  // production domain as not yet attached.
  if (!h) {
    if (process.env.VERCEL_ENV === "production") {
      const prod = normalizeHost(process.env.VERCEL_PROJECT_PRODUCTION_URL);
      if (!prod || prod.endsWith(".vercel.app")) return true;
      if (apexHostname(prod) === canonicalApex) return false;
      return true;
    }
    if (process.env.NODE_ENV !== "production") return true;
    return true;
  }

  // On Vercel but not the attached custom domain.
  if (process.env.VERCEL === "1") return true;

  if (process.env.NODE_ENV !== "production") return true;
  return false;
}

/** @deprecated Prefer shouldNoIndexHost / robotsForEnvironment; kept for sitemap gating. */
export function isPreviewDeployment() {
  if (process.env.VERCEL_ENV === "preview") return true;
  if (process.env.NEXT_PUBLIC_SITE_ENV === "preview") return true;
  if (process.env.NODE_ENV !== "production" && process.env.VERCEL_ENV !== "production") {
    return true;
  }
  return false;
}

export function robotsForHost(host?: string | null) {
  if (shouldNoIndexHost(host)) {
    return {
      index: false,
      follow: true,
      googleBot: { index: false, follow: true },
    } as const;
  }
  return {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  } as const;
}

/** HTML robots meta — host-aware when called from generateMetadata with headers(). */
export async function robotsForEnvironment() {
  const { headers } = await import("next/headers");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return robotsForHost(host);
}

export function xRobotsTagForHost(host?: string | null) {
  return shouldNoIndexHost(host) ? "noindex, follow" : null;
}

export function isAllowedContentSlug(slug: string) {
  return (
    (urlMap.species as readonly string[]).includes(slug) ||
    (urlMap.methods as readonly string[]).includes(slug) ||
    (urlMap.guides as readonly string[]).includes(slug)
  );
}
