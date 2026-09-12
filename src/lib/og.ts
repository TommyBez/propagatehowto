import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPostBySlug } from "@/lib/posts";
import { isAllowedContentSlug, siteConfig } from "@/lib/site";

export const ogImageSize = { width: 1200, height: 630 } as const;
export const ogContentType = "image/jpeg" as const;

export type DeclaredOgImage = {
  /** Public path under /public, e.g. `/og.jpg`. */
  path: string;
  alt: string;
  width: number;
  height: number;
};

function declared(pathName: string, alt: string): DeclaredOgImage {
  return { path: pathName, alt, ...ogImageSize };
}

/**
 * Static-route OG declarations. Content posts keep `ogImage` / `imageAlt` in
 * frontmatter; route handlers only resolve and serve those bytes.
 */
export const ogImages = {
  default: declared("/og.jpg", siteConfig.name),
  home: declared(
    "/images/home-hero-og.jpg",
    "Two heart-shaped green cutting leaves rooting in a clear glass vase of water on a bright white surface",
  ),
  hub: declared(
    "/images/hub-plant-propagation-og.jpg",
    "Three glass jars of houseplant cuttings rooting in water on a sunlit windowsill",
  ),
  toolDli: declared(
    "/images/best-grow-lights-indoor-propagation-og.jpg",
    "Adjustable full-spectrum LED bar hung over a seedling tray of cuttings, with a tape measure showing canopy distance and a timer on the power strip",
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
export async function serveDeclaredOgImage(
  image: Pick<DeclaredOgImage, "path">,
): Promise<Response> {
  const buffer = await readFile(publicFilePath(image.path));
  return new Response(buffer, {
    headers: {
      "Content-Type": ogContentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

/** Frontmatter `ogImage` + `imageAlt`, or the site default for unknown slugs. */
export function resolveGuideOgImage(slug: string): DeclaredOgImage {
  if (!isAllowedContentSlug(slug)) return ogImages.default;
  try {
    const post = getPostBySlug(slug);
    return declared(post.ogImage, post.imageAlt);
  } catch {
    return ogImages.default;
  }
}
