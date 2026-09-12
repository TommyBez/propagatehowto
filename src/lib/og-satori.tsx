import type { CSSProperties } from "react";
import { ImageResponse } from "next/og";
import {
  ogImageSize,
  ogPngContentType,
  type SatoriOgImage,
} from "@/lib/og";

export { ogPngContentType };

const canvas = "#E7EFE6";
const paper = "#F4F8F3";
const ink = "#1A211C";
const leaf = "#2F6B4F";

const TTF_USER_AGENT =
  "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";

type OgFontWeight = 400 | 600;

type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: OgFontWeight;
  style: "normal";
};

/** Same families as next/font in the app. TTF so Satori can parse them. */
async function loadGoogleFontFile(
  family: string,
  weight: OgFontWeight,
): Promise<ArrayBuffer | null> {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}`;
    const cssRes = await fetch(cssUrl, { headers: { "User-Agent": TTF_USER_AGENT } });
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src: url\(([^)]+)\) format\('(opentype|truetype)'\)/);
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1]);
    if (!fontRes.ok) return null;
    return fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

async function loadOgFonts(): Promise<OgFont[]> {
  const [literata, plex] = await Promise.all([
    loadGoogleFontFile("Literata", 600),
    loadGoogleFontFile("IBM Plex Sans", 400),
  ]);
  const fonts: OgFont[] = [];
  if (literata) {
    fonts.push({ name: "Literata", data: literata, weight: 600, style: "normal" });
  }
  if (plex) {
    fonts.push({ name: "IBM Plex Sans", data: plex, weight: 400, style: "normal" });
  }
  return fonts;
}

/** Request-independent; module scope keeps the metadata route statically prerendered. */
const ogFonts = await loadOgFonts();

function LeafMark() {
  return (
    <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
      <rect width="64" height="64" rx="12" fill={canvas} />
      <path
        d="M32 8C24 20 20 32 20 44c0 8 5 12 12 12s12-4 12-12c0-12-4-24-12-36Z"
        fill={leaf}
        fillOpacity="0.28"
        stroke={leaf}
        strokeWidth="2.25"
        strokeLinejoin="round"
      />
      <path
        d="M32 16v32"
        stroke={ink}
        strokeOpacity="0.4"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M32 28c-4 3-7 7-8.5 12"
        stroke={leaf}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M32 34c4 2.5 7 6 8.5 10"
        stroke={leaf}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

type SatoriCardInput = SatoriOgImage & { cue?: string };

/** Satori drops U+0020 in flex text; word spans restore readable spacing. */
function Words({
  text,
  style,
  gapEm = 0.28,
}: {
  text: string;
  style: CSSProperties;
  gapEm?: number;
}) {
  const fontSize = typeof style.fontSize === "number" ? style.fontSize : 28;
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div
      style={{
        flexWrap: "wrap",
        alignItems: "baseline",
        columnGap: Math.round(fontSize * gapEm),
        rowGap: Math.round(fontSize * 0.22),
        ...style,
        display: "flex",
      }}
    >
      {words.map((word, index) => (
        <span key={`${index}-${word}`}>{word}</span>
      ))}
    </div>
  );
}

function OgCard({ title, subtitle, cue }: SatoriCardInput) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: canvas,
        padding: 48,
        color: ink,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: paper,
          border: `1px solid ${leaf}33`,
          padding: "48px 56px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <LeafMark />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Words
              text="Propagate How-To"
              style={{
                fontFamily: "Literata",
                fontSize: 28,
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            />
            <div
              style={{
                display: "flex",
                marginTop: 10,
                width: 72,
                height: 1,
                backgroundColor: leaf,
              }}
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 36,
            width: "100%",
            height: 1,
            backgroundColor: `${ink}24`,
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flexGrow: 1,
            justifyContent: "center",
            paddingRight: cue ? 80 : 0,
          }}
        >
          <Words
            text={title}
            style={{
              fontFamily: "Literata",
              fontSize: 64,
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
              maxWidth: 920,
            }}
          />
          {subtitle ? (
            <Words
              text={subtitle}
              style={{
                marginTop: 22,
                fontFamily: "IBM Plex Sans",
                fontSize: 28,
                lineHeight: 1.35,
                color: `${ink}B8`,
                maxWidth: 820,
              }}
            />
          ) : null}
        </div>

        {cue ? (
          <Words
            text={cue}
            gapEm={0.45}
            style={{
              justifyContent: "flex-end",
              fontFamily: "IBM Plex Sans",
              fontSize: 22,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: leaf,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

export function renderSatoriOgImage(input: SatoriCardInput) {
  return new ImageResponse(<OgCard {...input} />, {
    ...ogImageSize,
    fonts: ogFonts,
  });
}
