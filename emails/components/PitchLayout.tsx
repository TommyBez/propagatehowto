import type { ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Tailwind,
  Text,
  pixelBasedPreset,
} from "react-email";

export const FROM_BRAND = "Propagate How-To";
export const EDITORS_EMAIL = "editors@propagatehowto.com";
export const SITE_URL = "https://www.propagatehowto.com";

const tailwindConfig = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: {
        canvas: "#E7EFE6",
        paper: "#F4F8F3",
        ink: "#1A211C",
        leaf: "#2F6B4F",
      },
    },
  },
};

export function PitchLayout({
  preview,
  children,
}: {
  preview: string;
  children: ReactNode;
}) {
  return (
    <Html lang="en" dir="ltr">
      <Tailwind config={tailwindConfig}>
        <Head>
          <title>{preview}</title>
        </Head>
        <Body className="bg-canvas font-sans text-ink" lang="en" dir="ltr">
          <Preview>{preview}</Preview>
          <Container className="mx-auto max-w-xl bg-paper p-5" lang="en" dir="ltr">
            <Heading as="h1" className="mb-4 mt-0 text-xl font-semibold text-ink">
              {FROM_BRAND}
            </Heading>
            {children}
            <Hr className="border-solid border-gray-300" />
            <Text className="mb-0 mt-4 text-sm text-ink">
              <Link className="text-leaf underline" href={`mailto:${EDITORS_EMAIL}`}>
                {EDITORS_EMAIL}
              </Link>
              {" · "}
              <Link className="text-leaf underline" href={SITE_URL}>
                {SITE_URL}
              </Link>
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
