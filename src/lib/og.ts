import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPostBySlug } from "@/lib/posts";
import { isAllowedContentSlug, siteConfig } from "@/lib/site";

export const ogImageSize = { width: 1200, height: 630 } as const;
/** Photo OG handlers serve existing JPEGs. */
export const ogContentType = "image/jpeg" as const;
/** Satori / ImageResponse cards. */
export const ogPngContentType = "image/png" as const;

export type PhotoOgImage = {
  kind: "photo";
  /** Public path under /public, e.g. `/og.jpg`. */
  path: string;
  alt: string;
  width: number;
  height: number;
};

export type SatoriOgImage = {
  kind: "satori";
  title: string;
  subtitle?: string;
  alt: string;
};

export type DeclaredOgImage = PhotoOgImage | SatoriOgImage;

function photo(pathName: string, alt: string): PhotoOgImage {
  return { kind: "photo", path: pathName, alt, ...ogImageSize };
}

function satori(title: string, alt: string, subtitle?: string): SatoriOgImage {
  return subtitle === undefined
    ? { kind: "satori", title, alt }
    : { kind: "satori", title, subtitle, alt };
}

/**
 * Static-route OG declarations. Content posts keep `ogImage` / `imageAlt` in
 * frontmatter; route handlers only resolve those bytes or render a Satori card.
 */
export const ogImages = {
  default: photo("/og.jpg", siteConfig.name),
  home: photo(
    "/images/home-hero-og.jpg",
    "Two heart-shaped green cutting leaves rooting in a clear glass vase of water on a bright white surface",
  ),
  hub: photo(
    "/images/hub-plant-propagation-og.jpg",
    "Three glass jars of houseplant cuttings rooting in water on a sunlit windowsill",
  ),
  about: satori(
    "About Propagate How-To",
    "About Propagate How-To — indoor propagation field guide",
    "Indoor houseplant propagation guides. Concrete numbers for a sink or window.",
  ),
  toolDli: satori(
    "Propagation light calculator",
    "Propagation light DLI calculator — daily light for indoor cuttings",
    "Daily light integral for cuttings under windows and small LEDs",
  ),
  toolWater: satori(
    "Propagation water change calculator",
    "Propagation water change calculator — when to change the jar",
    "Iowa State, UMD, Illinois, and UMN notes for indoor cuttings",
  ),
  toolMethod: photo(
    "/images/propagation-method-calculator-og.jpg",
    "Labeled diagram of a pothos stem cutting, an African violet leaf petiole cutting, and a spider plant plantlet on its runner",
  ),
} as const satisfies Record<string, DeclaredOgImage>;

function publicFilePath(publicPath: string) {
  const relative = publicPath.replace(/^\/+/, "");
  const root = path.resolve(process.cwd(), "public");
  const full = path.resolve(root, relative);
  if (full !== root && !full.startsWith(`${root}${path.sep}`)) {
    throw new Error(`OG image path escapes public/: ${publicPath}`);
  }
  return full;
}

/** Serve a declared public JPEG as a metadata-image Response. */
export async function serveDeclaredOgImage(image: Pick<PhotoOgImage, "path">): Promise<Response> {
  const buffer = await readFile(publicFilePath(image.path));
  return new Response(buffer, {
    headers: {
      "Content-Type": ogContentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

/** Frontmatter `ogImage` + `imageAlt`, or the site default for unknown slugs. */
export function resolveGuideOgImage(slug: string): PhotoOgImage {
  if (!isAllowedContentSlug(slug)) return ogImages.default;
  try {
    const post = getPostBySlug(slug);
    return photo(post.ogImage, post.imageAlt);
  } catch {
    return ogImages.default;
  }
}
