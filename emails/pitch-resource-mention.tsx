import { Link, Text } from "react-email";
import { EDITORS_EMAIL, PitchLayout, SITE_URL } from "./components/PitchLayout";

export const subject = "Indoor propagation guides (free to link)";

export type PitchResourceMentionProps = {
  name?: string;
  leadNote?: string;
};

export default function PitchResourceMention({
  name = "there",
  leadNote,
}: PitchResourceMentionProps) {
  return (
    <PitchLayout preview={subject}>
      <Text className="mb-4 mt-0 text-base text-ink">{`Hi ${name},`}</Text>
      {leadNote ? <Text className="mb-4 mt-0 text-base text-ink">{leadNote}</Text> : null}
      <Text className="mb-4 mt-0 text-base text-ink">
        I’m Tommaso from Propagate How-To. We write indoor propagation guides with practical
        detail: node counts, water-change cadence, root length before potting. We also have a
        free DLI calculator for cuttings under windows and small LEDs.
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        If you keep a resources or further-reading list for houseplant readers, these might fit:
      </Text>
      <Text className="mb-2 mt-0 text-base text-ink">
        • Indoor methods index:{" "}
        <Link className="text-leaf underline" href="https://www.propagatehowto.com/plant-propagation">
          https://www.propagatehowto.com/plant-propagation
        </Link>
      </Text>
      <Text className="mb-2 mt-0 text-base text-ink">
        • Water propagation:{" "}
        <Link className="text-leaf underline" href="https://www.propagatehowto.com/water-propagation">
          https://www.propagatehowto.com/water-propagation
        </Link>
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        • Propagation light (DLI) tool:{" "}
        <Link className="text-leaf underline" href="https://www.propagatehowto.com/tools/propagation-light-dli">
          https://www.propagatehowto.com/tools/propagation-light-dli
        </Link>
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        Happy to match anchor text to your page. No fee, educational mention only. If a credit
        back from our guides fits, we’re glad to do that.
      </Text>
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

PitchResourceMention.PreviewProps = {
  name: "Sam",
  leadNote: "I enjoyed your houseplant resources list and thought these guides might sit well next to it.",
} satisfies PitchResourceMentionProps;
