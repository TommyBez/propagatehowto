import { Link, Text } from "react-email";
import { EDITORS_EMAIL, PitchLayout, SITE_URL } from "./components/PitchLayout";

export const subject = "Free DLI calculator for indoor cuttings";

export type PitchToolDliProps = {
  name?: string;
  creditSite?: string;
};

export default function PitchToolDli({
  name = "there",
  creditSite = "Fern & Shelf",
}: PitchToolDliProps) {
  const toolUrl = "https://www.propagatehowto.com/tools/propagation-light-dli";

  return (
    <PitchLayout preview={subject}>
      <Text className="mb-4 mt-0 text-base text-ink">{`Hi ${name},`}</Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        We published a free propagation light / DLI calculator for cuttings under windows and
        small LEDs:
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        <Link className="text-leaf underline" href={toolUrl}>
          {toolUrl}
        </Link>
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        It’s for beginners who have a phone PPFD reading and need a daily total for rooting, not a
        full tent schedule.
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        {`If you write about light for rooting, or keep a tools / further-reading list, a resource mention would help that audience. Glad to credit ${creditSite} from our grow-lights notes where it fits. Your PPFD/DLI work and this tool cover different jobs.`}
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">No fee.</Text>
      <Text className="mb-0 mt-0 text-base text-ink">
        Thanks,
        <br />
        Tommaso
        <br />
        Propagate How-To
        <br />
        <Link className="text-leaf underline" href={`mailto:${EDITORS_EMAIL}`}>
          {EDITORS_EMAIL}
        </Link>
        <br />
        <Link className="text-leaf underline" href={SITE_URL}>
          {SITE_URL}
        </Link>
      </Text>
    </PitchLayout>
  );
}

PitchToolDli.PreviewProps = {
  name: "Alex",
  creditSite: "Fern & Shelf",
} satisfies PitchToolDliProps;
