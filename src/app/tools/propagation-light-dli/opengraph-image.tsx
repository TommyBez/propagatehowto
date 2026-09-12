import { ogImages, ogImageSize, ogPngContentType } from "@/lib/og";
import { renderSatoriOgImage } from "@/lib/og-satori";

export const alt = ogImages.toolDli.alt;
export const size = ogImageSize;
export const contentType = ogPngContentType;

export default function OpenGraphImage() {
  return renderSatoriOgImage({
    ...ogImages.toolDli,
    cue: "DLI · hours",
  });
}
