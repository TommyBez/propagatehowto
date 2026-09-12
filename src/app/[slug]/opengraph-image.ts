import { getPostSlugs } from "@/lib/posts";
import {
  ogContentType,
  ogImageSize,
  resolveGuideOgImage,
  serveDeclaredOgImage,
} from "@/lib/og";

type ImageParams = { slug: string };

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export function generateImageMetadata({ params }: { params: ImageParams }) {
  const image = resolveGuideOgImage(params.slug);
  return [
    {
      id: "og",
      alt: image.alt,
      size: ogImageSize,
      contentType: ogContentType,
    },
  ];
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<ImageParams>;
}) {
  const { slug } = await params;
  return serveDeclaredOgImage(resolveGuideOgImage(slug));
}
