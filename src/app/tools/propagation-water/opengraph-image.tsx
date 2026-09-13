import { ogImages, ogImageSize, ogPngContentType } from "@/lib/og";
import { renderSatoriOgImage } from "@/lib/og-satori";

export const alt = ogImages.toolWater.alt;
export const size = ogImageSize;
export const contentType = ogPngContentType;

export default function OpenGraphImage() {
  return renderSatoriOgImage({
    ...ogImages.toolWater,
    cue: "Jar · cadence",
  });
}
