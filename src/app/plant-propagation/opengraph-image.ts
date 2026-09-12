import { ogContentType, ogImages, ogImageSize, serveDeclaredOgImage } from "@/lib/og";

export const alt = ogImages.hub.alt;
export const size = ogImageSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return serveDeclaredOgImage(ogImages.hub);
}
